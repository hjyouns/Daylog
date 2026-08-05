import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { DateBar } from '../components/DateBar';
import { TodoItem } from '../components/TodoItem';
import { useSelectedDate } from '../context/SelectedDateContext';
import {
  canScheduleNotifications,
  cancelTodoReminder,
  scheduleTodoReminder,
} from '../services/notifications';
import { loadTodos, loadTodosForDate, saveTodos } from '../storage/todos';
import { colors } from '../theme/colors';
import type { Todo } from '../types';
import { combineDateAndTime } from '../utils/date';
import { createId } from '../utils/id';

export function TodayScreen() {
  const { dateKey, isSelectedToday } = useSelectedDate();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [dueTime, setDueTime] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const refresh = useCallback(async () => {
    setTodos(await loadTodosForDate(dateKey));
  }, [dateKey]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const persist = async (next: Todo[]) => {
    const all = await loadTodos();
    const others = all.filter((t) => t.dateKey !== dateKey);
    await saveTodos([...others, ...next]);
    setTodos(next);
  };

  const addTodo = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;

    let notificationId: string | null = null;
    let dueAt: string | null = null;

    if (dueTime) {
      const when = combineDateAndTime(dateKey, dueTime);
      dueAt = when.toISOString();
      notificationId = await scheduleTodoReminder(trimmed, when);
      if (!notificationId && when.getTime() > Date.now()) {
        Alert.alert(
          '알림',
          canScheduleNotifications()
            ? '알림 권한이 없어 리마인더 없이 저장했어요.'
            : 'Expo Go에서는 알림을 쓸 수 없어요. development build에서 다시 시도하세요.',
        );
      }
    }

    const next: Todo = {
      id: createId('todo'),
      title: trimmed,
      completed: false,
      dueAt,
      dateKey,
      notificationId,
      createdAt: new Date().toISOString(),
    };

    await persist([...todos, next]);
    setTitle('');
    setDueTime(null);
  };

  const toggleTodo = async (id: string) => {
    const next = await Promise.all(
      todos.map(async (todo) => {
        if (todo.id !== id) return todo;
        const completed = !todo.completed;
        if (completed) {
          await cancelTodoReminder(todo.notificationId);
          return { ...todo, completed, notificationId: null };
        }

        // 완료 해제: 미래 마감이면 알림 재예약
        if (todo.dueAt) {
          const when = new Date(todo.dueAt);
          if (when.getTime() > Date.now()) {
            const notificationId = await scheduleTodoReminder(todo.title, when);
            return { ...todo, completed, notificationId };
          }
        }
        return { ...todo, completed, notificationId: null };
      }),
    );
    await persist(next);
  };

  const editTodo = async (id: string, nextTitle: string) => {
    const next = todos.map((todo) =>
      todo.id === id ? { ...todo, title: nextTitle } : todo,
    );
    await persist(next);
  };

  const deleteTodo = async (id: string) => {
    const target = todos.find((t) => t.id === id);
    if (target) await cancelTodoReminder(target.notificationId);
    await persist(todos.filter((t) => t.id !== id));
  };

  const onTimeChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selected) setDueTime(selected);
  };

  const doneCount = todos.filter((t) => t.completed).length;
  const summary =
    todos.length === 0
      ? isSelectedToday
        ? '오늘 할 일을 추가해 보세요'
        : '이 날짜에 할 일을 추가해 보세요'
      : `${doneCount}/${todos.length} 완료`;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>Daylog</Text>
        <DateBar subtitle={summary} />
      </View>

      <View style={styles.composer}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="할 일 입력"
          placeholderTextColor={colors.muted}
          style={styles.input}
          onSubmitEditing={() => void addTodo()}
          returnKeyType="done"
        />
        <View style={styles.composerRow}>
          <Pressable
            style={styles.timeBtn}
            onPress={() => setShowPicker((v) => !v)}
          >
            <Text style={styles.timeBtnText}>
              {dueTime
                ? `알림 ${dueTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })}`
                : '알림 시간'}
            </Text>
          </Pressable>
          {dueTime ? (
            <Pressable onPress={() => setDueTime(null)}>
              <Text style={styles.clearTime}>지우기</Text>
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }} />
          <Pressable style={styles.addBtn} onPress={() => void addTodo()}>
            <Text style={styles.addBtnText}>추가</Text>
          </Pressable>
        </View>
        {showPicker ? (
          <DateTimePicker
            value={dueTime ?? new Date()}
            mode="time"
            is24Hour
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeChange}
          />
        ) : null}
      </View>

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <Text style={styles.empty}>아직 등록된 할 일이 없습니다.</Text>
        }
        renderItem={({ item }) => (
          <TodoItem
            todo={item}
            onToggle={(id) => void toggleTodo(id)}
            onDelete={(id) => void deleteTodo(id)}
            onEdit={(id, nextTitle) => void editTodo(id, nextTitle)}
          />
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
    paddingBottom: 8,
    gap: 10,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: -0.5,
  },
  composer: {
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    gap: 10,
  },
  input: {
    fontSize: 16,
    color: colors.ink,
    paddingVertical: 6,
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeBtn: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  timeBtnText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 13,
  },
  clearTime: {
    color: colors.muted,
    fontSize: 13,
  },
  addBtn: {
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
    paddingTop: 8,
    paddingBottom: 24,
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 40,
  },
});
