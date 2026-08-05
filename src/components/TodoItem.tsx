import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Todo } from '../types';
import { colors } from '../theme/colors';
import { formatTime } from '../utils/date';

type Props = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TodoItem({ todo, onToggle, onDelete }: Props) {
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
        <Text style={[styles.title, todo.completed && styles.titleDone]}>{todo.title}</Text>
        {todo.dueAt ? (
          <Text style={styles.meta}>알림 {formatTime(todo.dueAt)}</Text>
        ) : null}
      </View>

      <Pressable onPress={() => onDelete(todo.id)} hitSlop={8}>
        <Text style={styles.delete}>삭제</Text>
      </Pressable>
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
  delete: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
