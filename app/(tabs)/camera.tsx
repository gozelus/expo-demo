/**
 * 相机 Tab
 *
 * 能力：拍照、切换前后摄、二维码扫描。
 *
 * 关键依赖：
 *   - expo-camera CameraView（新 API，**不是** Camera）
 *   - expo-haptics 快门触觉
 *   - lib/permissions.ts 权限请求
 *
 * claude code 改这页时注意：
 *   - 用 CameraView 不是 Camera（旧 API 已 deprecated）
 *   - 权限拒绝态走 lib/permissions.ts 的 settings deeplink
 */
import { CameraView, type BarcodeScanningResult } from 'expo-camera';
import { useCameraPermissions } from '@/lib/permissions';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { SpringPressable } from '@/components/ui/SpringPressable';

export default function CameraTab() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [lastPhoto, setLastPhoto] = useState<string | null>(null);
  const cameraRef = useRef<CameraView | null>(null);

  const shutterScale = useSharedValue(1);
  const shutterAnim = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }],
  }));

  if (!permission) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Text>正在准备...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white px-8">
        <Text className="mb-4 text-center text-lg text-slate-800">
          需要相机权限才能展示拍照与扫码能力。
        </Text>
        <SpringPressable
          onPress={requestPermission}
          className="rounded-full bg-slate-900 px-6 py-3"
        >
          <Text className="text-white font-medium">允许相机权限</Text>
        </SpringPressable>
      </SafeAreaView>
    );
  }

  const takePicture = async () => {
    if (!cameraRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    shutterScale.value = withSpring(0.85, { damping: 12 }, () => {
      shutterScale.value = withSpring(1);
    });
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
    if (photo?.uri) setLastPhoto(photo.uri);
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={facing}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={(scanningResult: BarcodeScanningResult) => {
          console.log('[qr] scanned:', scanningResult.data);
        }}
      />
      <SafeAreaView edges={['bottom']} className="absolute inset-x-0 bottom-0">
        <View className="flex-row items-center justify-around px-8 py-6">
          <SpringPressable
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            className="rounded-full bg-white/30 px-4 py-2"
          >
            <Text className="text-white">翻转</Text>
          </SpringPressable>

          <Animated.View style={shutterAnim}>
            <SpringPressable
              onPress={takePicture}
              className="h-20 w-20 rounded-full border-4 border-white bg-white/30"
            >
              <View className="flex-1 rounded-full bg-white" />
            </SpringPressable>
          </Animated.View>

          <View className="h-14 w-14 overflow-hidden rounded-lg bg-white/30">
            {lastPhoto ? (
              <Image source={{ uri: lastPhoto }} style={{ flex: 1 }} />
            ) : (
              <View className="flex-1 items-center justify-center">
                <Text className="text-xs text-white">空</Text>
              </View>
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
