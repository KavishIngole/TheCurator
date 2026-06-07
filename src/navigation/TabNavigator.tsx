import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { TabParamList, RootStackParamList } from './types';
import HomeScreen from '@/screens/HomeScreen';
import DiscussionsScreen from '@/screens/DiscussionsScreen';
import DiscoverScreen from '@/screens/DiscoverScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import { CURRENT_USER } from '@/data/people.mock';
import { colors } from '@/theme';

const Tab = createBottomTabNavigator<TabParamList>();

type TabsNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

function CreatePlaceholder() {
  return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
}

function CreateTabIcon() {
  return (
    <View style={styles.createBox}>
      <Ionicons name="add" size={22} color={colors.textPri} />
    </View>
  );
}

function ProfileTabIcon({ focused }: { focused: boolean }) {
  return (
    <Image
      source={{ uri: CURRENT_USER.avatarUri }}
      style={[
        styles.profileIcon,
        focused && { borderWidth: 1.5, borderColor: colors.accent },
      ]}
      contentFit="cover"
    />
  );
}

export default function TabNavigator() {
  const navigation = useNavigation<TabsNavigation>();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.textPri,
        tabBarInactiveTintColor: colors.textMute,
        tabBarStyle: {
          backgroundColor: colors.bg,
          height: 64,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Discussions"
        component={DiscussionsScreen}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Create"
        component={CreatePlaceholder}
        options={{ tabBarIcon: () => <CreateTabIcon /> }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('AddMedia');
          },
        }}
      />
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'compass' : 'compass-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => <ProfileTabIcon focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  createBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.textSec,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
});
