import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors } from '../theme';
import { serverProfileStore } from '../storage/serverProfileStore';
import { getProviderForProfile } from '../providers/getProvider';
import { LLMError, ModelInfo } from '../types/llm';
import EmptyState from '../components/EmptyState';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ModelPicker'>;
type Rt = RouteProp<RootStackParamList, 'ModelPicker'>;

export default function ModelPickerScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { profileId, onSelect } = route.params;

  const [loading, setLoading] = useState(true);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const profile = await serverProfileStore.get(profileId);
        if (!profile) throw new LLMError('Server profile no longer exists.', 'http');
        const token = await serverProfileStore.getToken(profileId);
        const provider = getProviderForProfile(profile, token);
        const list = await provider.listModels();
        if (!cancelled) setModels(list);
      } catch (e) {
        if (!cancelled) setError(e instanceof LLMError ? e.message : String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profileId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Couldn't load models"
        body={error}
        ctaLabel="Edit this server"
        onPressCta={() => navigation.replace('ServerProfileEditor', { profileId })}
      />
    );
  }

  if (models.length === 0) {
    return <EmptyState title="No models found" body="This server isn't serving any models right now." />;
  }

  return (
    <FlatList
      data={models}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.row}
          onPress={() => {
            onSelect(item.id);
            navigation.goBack();
          }}
        >
          <Text style={styles.rowText}>{item.label ?? item.id}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { color: colors.textPrimary, fontSize: 16 },
});
