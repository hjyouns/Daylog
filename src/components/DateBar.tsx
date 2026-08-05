import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSelectedDate } from '../context/SelectedDateContext';
import { colors } from '../theme/colors';
import { formatKoreanDate } from '../utils/date';

type Props = {
  /** Optional line under the date (e.g. todo summary) */
  subtitle?: string;
};

export function DateBar({ subtitle }: Props) {
  const { dateKey, goPrev, goNext, goToday, isSelectedToday } = useSelectedDate();

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Pressable onPress={goPrev} style={styles.navBtn} hitSlop={8}>
          <Text style={styles.navText}>‹</Text>
        </Pressable>

        <View style={styles.center}>
          <Text style={styles.date}>{formatKoreanDate(dateKey)}</Text>
          {!isSelectedToday ? (
            <Pressable onPress={goToday} hitSlop={6}>
              <Text style={styles.todayLink}>오늘로</Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable onPress={goNext} style={styles.navBtn} hitSlop={8}>
          <Text style={styles.navText}>›</Text>
        </Pressable>
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 28,
    lineHeight: 30,
    color: colors.accent,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 8,
  },
  date: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: '700',
  },
  todayLink: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: '700',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 13,
    color: colors.muted,
  },
});
