import { useCallback, useEffect, useState } from 'react';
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
import { DateBar } from '../components/DateBar';
import { useSelectedDate } from '../context/SelectedDateContext';
import { loadMemos, loadMemosForDate, saveMemos } from '../storage/memos';
import { colors } from '../theme/colors';
import type { Memo } from '../types';
import { createId } from '../utils/id';

export function MemoScreen() {
  const { dateKey, isSelectedToday } = useSelectedDate();
  const [memos, setMemos] = useState<Memo[]>([]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const refresh = useCallback(async () => {
    setMemos(await loadMemosForDate(dateKey));
    setEditingId(null);
  }, [dateKey]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  useEffect(() => {
    setEditingId(null);
    setEditDraft('');
  }, [dateKey]);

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

  const startEdit = (memo: Memo) => {
    setEditingId(memo.id);
    setEditDraft(memo.content);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    const next = memos.map((memo) =>
      memo.id === editingId
        ? { ...memo, content: trimmed, updatedAt: new Date().toISOString() }
        : memo,
    );
    await persist(next);
    setEditingId(null);
    setEditDraft('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft('');
  };

  const deleteMemo = async (id: string) => {
    if (editingId === id) cancelEdit();
    await persist(memos.filter((m) => m.id !== id));
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.title}>메모</Text>
        <DateBar
          subtitle={
            isSelectedToday ? '짧은 메모를 남겨보세요' : '이 날짜의 메모'
          }
        />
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
        ListEmptyComponent={
          <Text style={styles.empty}>
            {isSelectedToday ? '오늘 메모가 없습니다.' : '이 날짜 메모가 없습니다.'}
          </Text>
        }
        renderItem={({ item }) => {
          const editing = editingId === item.id;
          return (
            <View style={styles.card}>
              {editing ? (
                <TextInput
                  value={editDraft}
                  onChangeText={setEditDraft}
                  style={styles.editInput}
                  multiline
                  autoFocus
                />
              ) : (
                <Text style={styles.cardText}>{item.content}</Text>
              )}
              <View style={styles.cardActions}>
                {editing ? (
                  <>
                    <Pressable onPress={() => void saveEdit()}>
                      <Text style={styles.save}>저장</Text>
                    </Pressable>
                    <Pressable onPress={cancelEdit}>
                      <Text style={styles.cancel}>취소</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Pressable onPress={() => startEdit(item)}>
                      <Text style={styles.edit}>수정</Text>
                    </Pressable>
                    <Pressable onPress={() => void deleteMemo(item.id)}>
                      <Text style={styles.delete}>삭제</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>
          );
        }}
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
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.ink,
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
  editInput: {
    minHeight: 72,
    fontSize: 15,
    color: colors.ink,
    lineHeight: 22,
    textAlignVertical: 'top',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 8,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 14,
  },
  edit: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: 13,
  },
  save: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 13,
  },
  cancel: {
    color: colors.muted,
    fontWeight: '600',
    fontSize: 13,
  },
  delete: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 13,
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 40,
  },
});
