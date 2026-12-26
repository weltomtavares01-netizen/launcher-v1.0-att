// Naming and ordering of files and folders read from the USB drive, kept free of React so they can be tested.
export const AUDIO_EXTENSIONS = ["mp3", "m4a", "aac", "flac", "wav", "ogg", "opus", "wma"];

export function isAudioName(name: string): boolean {
  const dot = name.lastIndexOf(".");
  return dot > 0 && AUDIO_EXTENSIONS.includes(name.slice(dot + 1).toLowerCase());
}

/** Seconds as the time shown beside a bar: 3:07, or 1:02:45 from an hour on. */
export function clockTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60) % 60;
  const rest = String(whole % 60).padStart(2, "0");
  const hours = Math.floor(whole / 3600);
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

/** The last name in an Android document address such as `…/document/1A2B-3C4D%3AMusicas%2Ffaixa.mp3`. */
export function nameFromUri(uri: string): string {
  const tail = uri.replace(/\/+$/, "").split("/").pop() ?? "";
  let decoded = tail;
  try {
    decoded = decodeURIComponent(tail);
  } catch {
    // A name with a stray % stays as it is.
  }
  const name = decoded.split("/").pop() ?? decoded;
  const colon = name.lastIndexOf(":");
  const short = colon >= 0 ? name.slice(colon + 1) : name;
  // The top of a drive has no name after the colon: show the drive's own label.
  return short || name.replace(/:$/, "") || "Dispositivo";
}

export function trackTitle(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

export type MediaEntry = { uri: string; name: string; folder: boolean };

/** Folders first, then files, each by name with numbers in counting order (2 before 10). */
export function sortEntries<T extends MediaEntry>(entries: T[]): T[] {
  return [...entries].sort((a, b) => {
    if (a.folder !== b.folder) return a.folder ? -1 : 1;
    return a.name.localeCompare(b.name, "pt-BR", { numeric: true, sensitivity: "base" });
  });
}

/** An audio file with the folder that holds it; with no tags read from the files, that folder is its album. */
export type Track = { uri: string; name: string; folderUri: string; folderName: string };
export type Album = { uri: string; name: string; tracks: Track[] };

/** One album per folder that holds music, by name, tracks in file order. */
export function groupAlbums(tracks: Track[]): Album[] {
  const albums = new Map<string, Album>();
  for (const track of tracks) {
    const album = albums.get(track.folderUri) ?? { uri: track.folderUri, name: track.folderName, tracks: [] };
    album.tracks.push(track);
    albums.set(track.folderUri, album);
  }
  return [...albums.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { numeric: true, sensitivity: "base" }));
}

/** The saved form of the library: each folder written once, so thousands of tracks stay small in storage. */
export type PackedIndex = { folders: [uri: string, name: string][]; tracks: [folder: number, uri: string, name: string][] };

export function packIndex(tracks: Track[]): PackedIndex {
  const folders: PackedIndex["folders"] = [];
  const seen = new Map<string, number>();
  const packed = tracks.map((track): PackedIndex["tracks"][number] => {
    let at = seen.get(track.folderUri);
    if (at === undefined) {
      at = folders.push([track.folderUri, track.folderName]) - 1;
      seen.set(track.folderUri, at);
    }
    return [at, track.uri, track.name];
  });
  return { folders, tracks: packed };
}

/** Anything that is not a saved library reads as an empty one. */
export function unpackIndex(raw: unknown): Track[] {
  const index = raw as Partial<PackedIndex> | null;
  if (!index || !Array.isArray(index.folders) || !Array.isArray(index.tracks)) return [];
  const tracks: Track[] = [];
  for (const [folder, uri, name] of index.tracks) {
    const owner = index.folders[folder];
    if (owner && typeof uri === "string" && typeof name === "string") tracks.push({ uri, name, folderUri: owner[0], folderName: owner[1] });
  }
  return tracks;
}

const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
const COVER_NAMES = ["cover", "folder", "front", "capa", "album", "albumart"];

/** The picture that stands for a folder of music: one named like a cover, otherwise the first picture by name. */
export function pickCover<T extends { name: string }>(files: T[]): T | undefined {
  const images = files
    .filter((file) => {
      const dot = file.name.lastIndexOf(".");
      return dot > 0 && IMAGE_EXTENSIONS.includes(file.name.slice(dot + 1).toLowerCase());
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { numeric: true, sensitivity: "base" }));
  const base = (file: T) => trackTitle(file.name).toLowerCase();
  return images.find((file) => COVER_NAMES.includes(base(file))) ?? images.find((file) => COVER_NAMES.some((name) => base(file).startsWith(name))) ?? images[0];
}
