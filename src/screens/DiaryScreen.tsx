import { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { DateBar } from '../components/DateBar';
import { useSelectedDate } from '../context/SelectedDateContext';
import { pickDiaryPhoto } from '../services/photos';
import { loadDiaryForDate, upsertDiary } from '../storage/diary';
import { colors } from '../theme/colors';
import { MOOD_OPTIONS, type DiaryEntry, type Mood } from '../types';
import { createId } from '../utils/id';

export function DiaryScreen() {
  const { dateKey, isSelectedToday } = useSelectedDate();
  const [entryId, setEntryId] = useState(createId('diary'));
  const [mood, setMood] = useState<Mood | null>(null);
  const [content, setContent] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const existing = await loadDiaryForDate(dateKey);
    if (existing) {
      setEntryId(existing.id);
      setMood(existing.mood);
      setContent(existing.content);
      setPhotoUri(existing.photoUri);
      setSavedAt(existing.updatedAt);
    } else {
      setEntryId(createId('diary'));
      setMood(null);
      setContent('');
      setPhotoUri(null);
      setSavedAt(null);
    }
  }, [dateKey]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const save = async () => {
    const entry: DiaryEntry = {
      id: entryId,
      dateKey,
      mood,
      content: content.trim(),
      photoUri,
      updatedAt: new Date().toISOString(),
    };
    await upsertDiary(entry);
    setSavedAt(entry.updatedAt);
    Alert.alert(
      '저장됨',
      isSelectedToday ? '오늘의 일기를 저장했어요.' : '선택한 날짜의 일기를 저장했어요.',
    );
  };

  const onPickPhoto = async () => {
    const uri = await pickDiaryPhoto();
    if (!uri) {
      Alert.alert('사진', '사진을 가져오지 못했거나 권한이 없어요.');
      return;
    }
    setPhotoUri(uri);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>하루 느낌</Text>
        <DateBar />

        <Text style={styles.label}>{isSelectedToday ? '오늘의 기분' : '이 날의 기분'}</Text>
        <View style={styles.moods}>
          {MOOD_OPTIONS.map((option) => {
            const active = mood === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setMood(option.value)}
                style={[styles.mood, active && styles.moodActive]}
              >
                <Text style={styles.emoji}>{option.emoji}</Text>
                <Text style={[styles.moodLabel, active && styles.moodLabelActive]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>짧은 일기</Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="그날은 어땠나요?"
          placeholderTextColor={colors.muted}
          style={styles.input}
          multiline
        />

        <Text style={styles.label}>사진 (선택, 1장)</Text>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>아직 사진이 없습니다</Text>
          </View>
        )}
        <View style={styles.photoActions}>
          <Pressable style={styles.secondaryBtn} onPress={() => void onPickPhoto()}>
            <Text style={styles.secondaryBtnText}>
              {photoUri ? '사진 바꾸기' : '사진 추가'}
            </Text>
          </Pressable>
          {photoUri ? (
            <Pressable onPress={() => setPhotoUri(null)}>
              <Text style={styles.removePhoto}>사진 제거</Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable style={styles.saveBtn} onPress={() => void save()}>
          <Text style={styles.saveBtnText}>저장</Text>
        </Pressable>
        {savedAt ? (
          <Text style={styles.savedHint}>
            마지막 저장 {new Date(savedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.ink,
  },
  label: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  moods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mood: {
    width: '18%',
    minWidth: 60,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 10,
    gap: 4,
  },
  moodActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  emoji: {
    fontSize: 22,
  },
  moodLabel: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '600',
  },
  moodLabelActive: {
    color: colors.accent,
  },
  input: {
    minHeight: 140,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    fontSize: 16,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    backgroundColor: colors.line,
  },
  photoPlaceholder: {
    height: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  photoPlaceholderText: {
    color: colors.muted,
  },
  photoActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  secondaryBtn: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  secondaryBtnText: {
    color: colors.accent,
    fontWeight: '700',
  },
  removePhoto: {
    color: colors.danger,
    fontWeight: '600',
  },
  saveBtn: {
    marginTop: 12,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  savedHint: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
  },
});
