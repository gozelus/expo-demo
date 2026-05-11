import { forwardRef, type ReactNode } from 'react';
import { Pressable, type PressableProps, type View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = PressableProps & {
  children: ReactNode;
  scale?: number;
};

export const SpringPressable = forwardRef<View, Props>(
  ({ children, scale = 0.96, onPressIn, onPressOut, style, ...rest }, ref) => {
    const pressed = useSharedValue(1);

    const animStyle = useAnimatedStyle(() => ({
      transform: [{ scale: pressed.value }],
    }));

    return (
      <AnimatedPressable
        ref={ref}
        onPressIn={(e) => {
          pressed.value = withSpring(scale, { damping: 15, stiffness: 200 });
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          pressed.value = withSpring(1, { damping: 15, stiffness: 200 });
          onPressOut?.(e);
        }}
        style={[animStyle, style]}
        {...rest}
      >
        {children}
      </AnimatedPressable>
    );
  },
);
SpringPressable.displayName = 'SpringPressable';
