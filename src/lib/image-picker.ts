import * as ImagePicker from 'expo-image-picker';

/**
 * Opens the photo library and returns the picked image URI (null if cancelled).
 * Native: a local file:// URI. Upload it to your backend/storage before saving
 * it on a shared record; the mock repository just stores the URI.
 */
export async function pickImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [16, 10],
    quality: 0.7,
  });
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}
