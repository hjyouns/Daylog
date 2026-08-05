import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DiaryScreen } from '../screens/DiaryScreen';
import { MemoScreen } from '../screens/MemoScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { colors } from '../theme/colors';

export type RootTabParamList = {
  Today: undefined;
  Memo: undefined;
  Diary: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text
      style={{
        fontSize: 12,
        fontWeight: focused ? '800' : '600',
        color: focused ? colors.accent : colors.muted,
      }}
    >
      {label}
    </Text>
  );
}

export function RootTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tab.Screen
        name="Today"
        component={TodayScreen}
        options={{
          title: '오늘',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 16, color, fontWeight: '700' }}>T</Text>
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="오늘" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Memo"
        component={MemoScreen}
        options={{
          title: '메모',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 16, color, fontWeight: '700' }}>M</Text>
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="메모" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Diary"
        component={DiaryScreen}
        options={{
          title: '일기',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 16, color, fontWeight: '700' }}>D</Text>
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="일기" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}
