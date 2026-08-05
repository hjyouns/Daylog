import { useCallback, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadMemos, loadMemosForDate, saveMemos } from '../storage/memos';
import { colors } from '../theme/colors';
import type { Memo } from '../types';
import { formatKoreanDate, toDateKey } from '../utils/date';
import { createId } from '../utils/id';

export function MemoScreen() {
  const dateKey = toDateKey();
  const [memos, setMemos] = useState<Memo[]>([]);
  const [content, setContent] = useState('');

  const refresh = useCallback(async () => {
    setMemos(await loadMemosForDate(dateKey));
  }, [dateKey]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const persist = async (next: Memo[]) => {
    const all = await loadMemos();
    const others = all.filter((m) => m.dateKey !== dateKey);
    await saveMemos([...others, ...next]);
    setMemos(next);
  };

  const addMemo = async () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const next: Memo = {
      id: createId('memo'),
      content: trimmed,
      dateKey,
      updatedAt: new Date().toISOString(),
    };
    await persist([next, ...memos]);
    setContent('');
  };

  const deleteMemo = async (id: string) => {
    await persist(memos.filter((m) => m.id !== id));
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.title}>메모</Text>
        <Text style={styles.sub}>{formatKoreanDate()} · 짧은 메모를 남겨보세요</Text>
      </View>

      <View style={styles.composer}>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="메모 내용"
          placeholderTextColor={colors.muted}
          style={styles.input}
          multiline
        />
        <Pressable style={styles.addBtn} onPress={() => void addMemo()}>
          <Text style={styles.addBtnText}>저장</Text>
        </Pressable>
      </View>

      <FlatList
        data={memos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={<Text style={styles.empty}>오늘 메모가 없습니다.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardText}>{item.content}</Text>
            <Pressable onPress={() => void deleteMemo(item.id)}>
              <Text style={styles.delete}>삭제</Text>
            </Pressable>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingTop: 18,
    paddingHorizontal: 20,
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.ink,
  },
  sub: {
    color: colors.muted,
    fontSize: 13,
  },
  composer: {
    margin: 20,
    marginBottom: 8,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    gap: 10,
  },
  input: {
    minHeight: 72,
    fontSize: 16,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  addBtn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 10,
  },
  cardText: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  delete: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 13,
    alignSelf: 'flex-end',
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 40,
  },
});
