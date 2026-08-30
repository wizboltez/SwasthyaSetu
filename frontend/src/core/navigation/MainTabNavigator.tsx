import React from 'react';
import { createBottomTabNavigator, BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AppStackParamList } from './AppNavigator';
import { Text, View, StyleSheet } from 'react-native';
import Theme from '../theme/theme';

import MainHomeScreen from '../../features/dashboard/screens/MainHomeScreen';
import GuidanceScreen from '../../features/guidance/screens/GuidanceScreen';
import ProfileScreen from '../../features/profile/screens/ProfileScreen';
import ContractionMonitoringNavigator from './ContractionMonitoringNavigator';
import VitalsScreen from '../../features/health/screens/VitalsScreen';

export type MainTabParamList = {
  Home: undefined;
  Guidance: undefined;
  Vitals: undefined;
  Monitoring: undefined;
  Profile: undefined;
};

export type MainTabScreenProps<T extends keyof MainTabParamList> = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList, T>,
    StackNavigationProp<AppStackParamList>
  >;
  route: RouteProp<MainTabParamList, T>;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const TabIcon: React.FC<{ label: string; focused: boolean }> = ({
  label,
  focused,
}) => (
  <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
    <Text style={[styles.iconText, focused && styles.iconTextActive]}>{label}</Text>
  </View>
);

const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: Theme.colors.primary,
  tabBarInactiveTintColor: Theme.colors.textMuted,
  tabBarStyle: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    paddingBottom: 6,
    paddingTop: 6,
    height: 64,
    ...Theme.shadows.medium,
  },
  tabBarLabelStyle: {
    fontSize: 11,
    fontWeight: '600' as const,
    marginTop: -2,
  },
};

const homeOptions = {
  tabBarLabel: 'Home',
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <TabIcon label="🏠" focused={focused} />
  ),
};

const guidanceOptions = {
  tabBarLabel: 'Guidance',
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <TabIcon label="📋" focused={focused} />
  ),
};

const monitoringOptions = {
  tabBarLabel: 'Monitor',
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <TabIcon label="📡" focused={focused} />
  ),
};

const profileOptions = {
  tabBarLabel: 'Settings',
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <TabIcon label="⚙️" focused={focused} />
  ),
};

const vitalsOptions = {
  tabBarLabel: 'Vitals',
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <TabIcon label="🫀" focused={focused} />
  ),
};

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen
        name="Home"
        component={MainHomeScreen}
        options={homeOptions}
      />
      <Tab.Screen
        name="Guidance"
        component={GuidanceScreen}
        options={guidanceOptions}
      />
      <Tab.Screen
        name="Vitals"
        component={VitalsScreen}
        options={vitalsOptions}
      />
      <Tab.Screen
        name="Monitoring"
        component={ContractionMonitoringNavigator}
        options={monitoringOptions}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={profileOptions}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerActive: {
    backgroundColor: Theme.colors.primaryLight,
  },
  iconText: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconTextActive: {
    opacity: 1,
  },
});

export default MainTabNavigator;
