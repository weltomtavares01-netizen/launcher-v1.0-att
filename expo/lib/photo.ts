// The owner's own picture for the background, chosen through the system's file picker and copied into the app's
// own storage, so it still shows after the drive it came from is removed.
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

export const photoAvailable = Platform.OS !== "web";

const PREFIX = "wallpaper-";

/** The kept copy's address, "failed" when the picture could not be kept, or null when the picker was closed. */
export async function pickPhoto(): Promise<{ uri: string } | "failed" | null> {
  if (!photoAvailable) return null;
  let picked: File;
  try {
    const answer = await File.pickFileAsync({ mimeTypes: "image/*" });
    if (answer.canceled) return null;
    picked = answer.result;
  } catch {
    // Closing the picker without choosing is not an error.
    return null;
  }
  try {
    const ending = /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.exec(picked.name ?? "")?.[1]?.toLowerCase() ?? "jpg";
    // A new name each time: a picture under the old name would still be shown from memory.
    const kept = new File(Paths.document, `${PREFIX}${Date.now()}.${ending}`);
    await picked.copy(kept);
    return { uri: kept.uri };
  } catch {
    return "failed";
  }
}

/** Frees the copy of a picture that is no longer the owner's choice. */
export function forgetPhoto(uri: string) {
  if (!photoAvailable || !uri.includes(`/${PREFIX}`)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Already gone.
  }
}
