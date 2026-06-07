import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import TabNavigator from './TabNavigator';
import AlbumViewScreen from '@/screens/AlbumViewScreen';
import CreateAlbumScreen from '@/screens/CreateAlbumScreen';
import AddMediaScreen from '@/screens/AddMediaScreen';
import AccessControlScreen from '@/screens/AccessControlScreen';
import SharedViewerScreen from '@/screens/SharedViewerScreen';
import { colors } from '@/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="AlbumView" component={AlbumViewScreen} />
      <Stack.Screen
        name="CreateAlbum"
        component={CreateAlbumScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="AddMedia"
        component={AddMediaScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="AccessControl" component={AccessControlScreen} />
      <Stack.Screen name="SharedViewer" component={SharedViewerScreen} />
    </Stack.Navigator>
  );
}
