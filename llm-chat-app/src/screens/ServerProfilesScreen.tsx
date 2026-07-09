import React, { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors } from '../theme';
import { serverProfileStore } from '../storage/serverProfileStore';
import { ServerProfile } from '../types/models';
import EmptyState from '../components/EmptyState';
import ServerProfileListItem from '../components/ServerProfileListItem';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ServerProfiles'>;
type Rt = RouteProp<RootStackParamList, 'ServerProfiles'>;

export default function ServerProfilesScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { selectMode, onSelect } = route.params ?? {};
  const [profiles, setProfiles] = useState<ServerProfile[]>([]);

  const reload = useCallback(async () => {
    setProfiles(await serverProfileStore.list());
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: selectMode ? 'Choose a server' : 'Servers',
      headerRight: selectMode
        ? undefined
        : () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('ServerProfileEditor', {})}
              hitSlop={12}
            >
              <Text style={styles.headerAction}>Add</Text>
            </TouchableOpacity>
          ),
    });
  }, [navigation, selectMode]);

  function handlePress(profile: ServerProfile) {
    if (selectMode && onSelect) {
      onSelect(profile);
      return;
    }
    navigation.navigate('ServerProfileEditor', { profileId: profile.id });
  }

  function handleDelete(profile: ServerProfile) {
    Alert.alert(
      'Delete server?',
      `"${profile.name}" will be removed. Existing chats keep their history but will need a new server assigned before you can continue them.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await serverProfileStore.remove(profile.id);
            reload();
          },
        },
      ],
    );
  }

  if (profiles.length === 0) {
    return (
      <EmptyState
        title="No servers configured"
        body="Add the address of a local LLM server (Ollama, LM Studio, llama.cpp server) to get started."
        ctaLabel="Add a server"
        onPressCta={() => navigation.navigate('ServerProfileEditor', {})}
      />
    );
  }

  return (
    <FlatList
      data={profiles}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ServerProfileListItem
          profile={item}
          onPress={() => handlePress(item)}
          onDelete={selectMode ? undefined : () => handleDelete(item)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  headerAction: { color: colors.accent, fontSize: 15, fontWeight: '600' },
});
