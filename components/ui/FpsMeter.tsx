import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useFrameCallback, useSharedValue, runOnJS } from 'react-native-reanimated';

export function FpsMeter() {
  const lastTime = useSharedValue(0);
  const frames = useSharedValue(0);
  const [fps, setFps] = useState(60);

  const scheduleFpsUpdate = (value: number) => {
    setFps(value);
  };

  useFrameCallback((info) => {
    'worklet';
    if (lastTime.value === 0) {
      lastTime.value = info.timestamp;
      return;
    }
    frames.value += 1;
    const elapsed = info.timestamp - lastTime.value;
    if (elapsed >= 1000) {
      const computed = Math.round((frames.value * 1000) / elapsed);
      frames.value = 0;
      lastTime.value = info.timestamp;
      runOnJS(scheduleFpsUpdate)(computed);
    }
  });

  if (!__DEV__) return null;

  const color = fps >= 58 ? '#22c55e' : fps >= 50 ? '#eab308' : '#ef4444';

  return (
    <View
      style={{
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 24,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        zIndex: 9999,
      }}
      pointerEvents="none"
    >
      <Text style={{ color, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
        {fps} fps
      </Text>
    </View>
  );
}
