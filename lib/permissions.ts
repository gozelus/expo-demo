import { Camera } from 'expo-camera';
import * as Contacts from 'expo-contacts';
import { Alert, Linking } from 'react-native';

type PermissionResult = { granted: boolean; canAskAgain: boolean };

const promptToOpenSettings = (title: string) => {
  Alert.alert(
    title,
    '请前往系统设置开启权限。',
    [
      { text: '取消', style: 'cancel' },
      { text: '去设置', onPress: () => Linking.openSettings() },
    ],
  );
};

export async function requestCameraPermission(): Promise<PermissionResult> {
  const { status, canAskAgain } = await Camera.requestCameraPermissionsAsync();
  if (status !== 'granted' && !canAskAgain) {
    promptToOpenSettings('需要相机权限');
  }
  return { granted: status === 'granted', canAskAgain };
}

export async function requestContactsPermission(): Promise<PermissionResult> {
  const { status, canAskAgain } = await Contacts.requestPermissionsAsync();
  if (status !== 'granted' && !canAskAgain) {
    promptToOpenSettings('需要通讯录权限');
  }
  return { granted: status === 'granted', canAskAgain };
}
