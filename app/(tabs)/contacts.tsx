/**
 * 通讯录 Tab
 *
 * 能力：读取本地联系人 + 拼音/字母分组 + 头像列表。
 *
 * 关键依赖：
 *   - expo-contacts
 *   - hooks/useContacts 封装权限 + 读取
 *
 * claude code 改这页时注意：
 *   - 联系人数据不上传任何地方
 *   - 详情过场用 sharedTransitionTag={`avatar-${id}`}
 */
import { Link } from 'expo-router';
import React, { useMemo } from 'react';
import { SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';

import { SpringPressable } from '@/components/ui/SpringPressable';
import { useContacts, type ContactItem } from '@/hooks/useContacts';

type Section = { title: string; data: ContactItem[] };

export default function ContactsTab() {
  const { contacts, permitted } = useContacts();

  const sections: Section[] = useMemo(() => {
    if (!contacts) return [];
    const grouped = new Map<string, ContactItem[]>();
    for (const c of contacts) {
      const arr = grouped.get(c.initial) ?? [];
      arr.push(c);
      grouped.set(c.initial, arr);
    }
    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([title, data]) => ({ title, data }));
  }, [contacts]);

  if (permitted === false) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white px-8">
        <Text className="text-center text-slate-700">
          需要通讯录权限。请到系统设置开启后返回。
        </Text>
      </SafeAreaView>
    );
  }

  if (!contacts) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Text className="text-slate-500">正在读取通讯录...</Text>
      </SafeAreaView>
    );
  }

  if (contacts.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Text className="text-slate-500">通讯录为空</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="px-4 py-2">
        <Text className="text-2xl font-bold text-slate-900">通讯录</Text>
        <Text className="text-sm text-slate-500">
          点头像有共享元素过场动画
        </Text>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <View className="bg-slate-100 px-4 py-1">
            <Text className="text-xs font-semibold text-slate-500">
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/contacts/[id]', params: { id: item.id, name: item.name } }} asChild>
            <SpringPressable className="flex-row items-center gap-3 px-4 py-3">
              {/* sharedTransitionTag is experimental in Reanimated 4 – cast via any to bypass missing prop type */}
              {(() => {
                const AVView = Animated.View as React.ComponentType<React.ComponentProps<typeof Animated.View> & { sharedTransitionTag?: string }>;
                return (
                  <AVView
                    sharedTransitionTag={`avatar-${item.id}`}
                    className="h-10 w-10 items-center justify-center rounded-full bg-slate-200"
                  >
                    <Text className="text-base font-semibold text-slate-700">
                      {item.name.slice(0, 1)}
                    </Text>
                  </AVView>
                );
              })()}
              <View className="flex-1">
                <Text className="text-base text-slate-900">{item.name}</Text>
                {item.phone ? (
                  <Text className="text-xs text-slate-500">{item.phone}</Text>
                ) : null}
              </View>
            </SpringPressable>
          </Link>
        )}
        ItemSeparatorComponent={() => <View className="ml-16 h-px bg-slate-100" />}
      />
    </SafeAreaView>
  );
}
