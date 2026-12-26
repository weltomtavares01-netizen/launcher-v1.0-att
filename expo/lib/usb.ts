// Reading folders the owner granted through Android's own storage picker, where a USB drive appears as a device.
import { Directory } from "expo-file-system";
import { Platform } from "react-native";

import { isAudioName, type MediaEntry, nameFromUri, pickCover, sortEntries, type Track } from "./media-files";

export const storageAvailable = Platform.OS === "android";

/** Opens the system picker; the grant is kept by Android, so the folder still opens after a restart. */
export async function pickRoot(): Promise<MediaEntry | null> {
  if (!storageAvailable) return null;
  try {
    const directory = await Directory.pickDirectoryAsync();
    return directory?.uri ? { uri: directory.uri, name: nameFromUri(directory.uri), folder: true } : null;
  } catch {
    // Closing the picker without choosing is not an error.
    return null;
  }
}

/** Subfolders and the accepted files (audio unless told otherwise) of a folder. Throws when the drive was removed or the grant is gone. */
export function listFolder(uri: string, accept: (name: string) => boolean = isAudioName): MediaEntry[] {
  const entries = new Directory(uri).list().map((item) => ({
    uri: item.uri,
    name: nameFromUri(item.uri),
    folder: item instanceof Directory,
  }));
  return sortEntries(entries.filter((entry) => !entry.name.startsWith(".") && (entry.folder || accept(entry.name))));
}

/** The picture kept beside the songs of a folder, such as `cover.jpg`. Null when there is none or the drive is out. */
export function findCover(folderUri: string): string | null {
  if (!storageAvailable) return null;
  try {
    const files = new Directory(folderUri)
      .list()
      .filter((item) => !(item instanceof Directory))
      .map((item) => ({ uri: item.uri, name: nameFromUri(item.uri) }))
      .filter((file) => !file.name.startsWith("."));
    return pickCover(files)?.uri ?? null;
  } catch {
    return null;
  }
}

export const TRACK_LIMIT = 3000;
const DEPTH_LIMIT = 10;

export type ScanResult = { tracks: Track[]; truncated: boolean; unreadable: string[] };

/** Every audio file under the chosen folders, read in one pass, a folder at a time so the screen keeps answering on a slow drive. */
export async function scanTracks(roots: MediaEntry[], onProgress: (found: number) => void): Promise<ScanResult> {
  const tracks: Track[] = [];
  const unreadable: string[] = [];
  const pending = roots.map((root) => ({ entry: root, depth: 0 }));
  let truncated = false;
  while (pending.length > 0 && !truncated) {
    const { entry, depth } = pending.shift()!;
    let entries: MediaEntry[];
    try {
      entries = listFolder(entry.uri, isAudioName);
    } catch {
      if (depth === 0) unreadable.push(entry.name);
      continue;
    }
    for (const item of entries) {
      if (item.folder) continue;
      if (tracks.length >= TRACK_LIMIT) {
        truncated = true;
        break;
      }
      tracks.push({ uri: item.uri, name: item.name, folderUri: entry.uri, folderName: entry.name });
    }
    if (depth < DEPTH_LIMIT) {
      pending.unshift(...entries.filter((item) => item.folder).map((item) => ({ entry: item, depth: depth + 1 })));
    }
    onProgress(tracks.length);
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 0));
  }
  return { tracks, truncated, unreadable };
}
