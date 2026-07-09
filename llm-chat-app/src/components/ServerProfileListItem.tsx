import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';
import { ServerProfile } from '../types/models';

export default function ServerProfileListItem({
  profile,
  onPress,
  onDelete,
}: {
  profile: ServerProfile;
  onPress: () => void;
  onDelete?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.url} numberOfLines={1}>
          {profile.baseUrl}
        </Text>
      </View>
      {onDelete && (
        <TouchableOpacity onPress={onDelete} hitSlop={12} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  url: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  deleteBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  deleteText: { color: colors.danger, fontSize: 14 },
});
