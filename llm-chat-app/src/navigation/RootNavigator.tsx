import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme';
import { ServerProfile } from '../types/models';
import ConversationListScreen from '../screens/ConversationListScreen';
import ChatScreen from '../screens/ChatScreen';
import ServerProfilesScreen from '../screens/ServerProfilesScreen';
import ServerProfileEditorScreen from '../screens/ServerProfileEditorScreen';
import ModelPickerScreen from '../screens/ModelPickerScreen';

export type RootStackParamList = {
  ConversationList: undefined;
  Chat: { conversationId: string };
  ServerProfiles: {
    selectMode?: boolean;
    onSelect?: (profile: ServerProfile) => void;
  };
  ServerProfileEditor: { profileId?: string };
  ModelPicker: {
    profileId: string;
    onSelect: (modelId: string) => void;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    primary: colors.accent,
    text: colors.textPrimary,
  },
};

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen
          name="ConversationList"
          component={ConversationListScreen}
          options={{ title: 'Chats' }}
        />
        <Stack.Screen name="Chat" component={ChatScreen} options={{ title: '' }} />
        <Stack.Screen
          name="ServerProfiles"
          component={ServerProfilesScreen}
          options={{ title: 'Servers' }}
        />
        <Stack.Screen
          name="ServerProfileEditor"
          component={ServerProfileEditorScreen}
          options={{ title: 'Server' }}
        />
        <Stack.Screen
          name="ModelPicker"
          component={ModelPickerScreen}
          options={{ title: 'Choose a model', presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
