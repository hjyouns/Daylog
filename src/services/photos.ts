import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';

export async function pickDiaryPhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    allowsEditing: true,
    aspect: [4, 3],
  });

  if (result.canceled || !result.assets[0]?.uri) {
    return null;
  }

  const sourceUri = result.assets[0].uri;
  const dir = `${FileSystem.documentDirectory}daylog-photos/`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }

  const filename = `diary_${Date.now()}.jpg`;
  const dest = `${dir}${filename}`;
  await FileSystem.copyAsync({ from: sourceUri, to: dest });
  return dest;
}
