import * as ImagePicker from 'expo-image-picker';

/**
 * Web: returns a data: URI (survives reloads, unlike blob: URLs), so the mock repository
 * can persist it in localStorage. Keep quality low: localStorage holds ~5 MB.
 * With a real backend, upload `result.assets[0].file` (a File) with FormData instead.
 */
export async function pickImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5, base64: true });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  return asset.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : asset.uri;
}
