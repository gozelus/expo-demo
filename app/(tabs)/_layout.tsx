import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf="house.fill" drawable="home" />
        <Label>性能</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="camera">
        <Icon sf="camera.fill" drawable="camera" />
        <Label>相机</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="contacts">
        <Icon sf="person.2.fill" drawable="contacts" />
        <Label>通讯录</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="network">
        <Icon sf="network" drawable="network" />
        <Label>网络</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="chat">
        <Icon sf="bubble.left.fill" drawable="chat" />
        <Label>AI</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
