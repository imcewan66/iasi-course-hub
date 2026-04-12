import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import MembersScreen from './src/screens/MembersScreen';
import BookScreen from './src/screens/BookScreen';
import ContactScreen from './src/screens/ContactScreen';

import { linking } from './src/linking';
import { colors } from './src/theme/colors';

const Tab = createBottomTabNavigator();

const icon = (emoji) => ({ focused }) => (
  <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.7 }}>{emoji}</Text>
);

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer linking={linking}>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: colors.green,
            tabBarInactiveTintColor: colors.textSecondary,
            tabBarStyle: {
              borderTopColor: colors.border,
              height: 60,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
          }}
        >
          <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: icon('🏠') }} />
          <Tab.Screen name="Members" component={MembersScreen} options={{ tabBarIcon: icon('👤') }} />
          <Tab.Screen name="Book" component={BookScreen} options={{ tabBarIcon: icon('🎿') }} />
          <Tab.Screen name="Contact" component={ContactScreen} options={{ tabBarIcon: icon('✉️') }} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
