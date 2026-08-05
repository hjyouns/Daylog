import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Todo } from '../types';
import { colors } from '../theme/colors';
import { formatTime } from '../utils/date';

type Props = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
};

export function TodoItem({ todo, onToggle, onDelete, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  useEffect(() => {
    if (!editing) setDraft(todo.title);
  }, [todo.title, editing]);

  const saveEdit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed !== todo.title) onEdit(todo.id, trimmed);
    setEditing(false);
  };

  const cancelEdit = () => {
    setDraft(todo.title);
    setEditing(false);
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onToggle(todo.id)}
        style={[styles.check, todo.completed && styles.checkOn]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}
      >
        {todo.completed ? <Text style={styles.checkMark}>✓</Text> : null}
      </Pressable>

      <View style={styles.body}>
        {editing ? (
          <TextInput
            value={draft}
            onChangeText={setDraft}
            style={styles.editInput}
            autoFocus
            onSubmitEditing={saveEdit}
            returnKeyType="done"
          />
        ) : (
          <>
            <Text style={[styles.title, todo.completed && styles.titleDone]}>{todo.title}</Text>
            {todo.dueAt ? (
              <Text style={styles.meta}>알림 {formatTime(todo.dueAt)}</Text>
            ) : null}
          </>
        )}
      </View>

      {editing ? (
        <View style={styles.actions}>
          <Pressable onPress={saveEdit} hitSlop={8}>
            <Text style={styles.save}>저장</Text>
          </Pressable>
          <Pressable onPress={cancelEdit} hitSlop={8}>
            <Text style={styles.cancel}>취소</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.actions}>
          <Pressable onPress={() => setEditing(true)} hitSlop={8}>
            <Text style={styles.edit}>수정</Text>
          </Pressable>
          <Pressable onPress={() => onDelete(todo.id)} hitSlop={8}>
            <Text style={styles.delete}>삭제</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: colors.accent,
  },
  checkMark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  titleDone: {
    color: colors.done,
    textDecorationLine: 'line-through',
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
  },
  editInput: {
    fontSize: 16,
    color: colors.ink,
    fontWeight: '600',
    paddingVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  actions: {
    gap: 10,
    alignItems: 'flex-end',
  },
  edit: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  save: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  cancel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  delete: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
