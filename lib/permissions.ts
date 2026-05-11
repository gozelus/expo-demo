import { useCameraPermissions as useCameraPermissionsRaw } from 'expo-camera';
import * as Contacts from 'expo-contacts';
import { Alert, Linking } from 'react-native';

export type PermissionResult = { granted: boolean; canAskAgain: boolean };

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

/**
 * 相机权限 hook —— 唯一从 expo-camera 暴露权限 API 的入口。
 * 页面用 const [permission, requestPermission] = useCameraPermissions();
 */
export const useCameraPermissions = useCameraPermissionsRaw;

/**
 * 通讯录权限 —— 命令式调用，封装了拒绝态 settings deeplink。
 */
export async function requestContactsPermission(): Promise<PermissionResult> {
  const { status, canAskAgain } = await Contacts.requestPermissionsAsync();
  if (status !== 'granted' && !canAskAgain) {
    promptToOpenSettings('需要通讯录权限');
  }
  return { granted: status === 'granted', canAskAgain };
}
