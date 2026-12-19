import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/auth';
import { useLanguage } from '../../src/i18n';
import { mobileApi } from '../../src/services/api';
import { COLORS } from '../../src/theme/colors';

export default function HomeScreen() {
  const { lang, t } = useLanguage();
  const { token } = useAuth();
  const [shloka, setShloka] = useState<{
    sanskritText: string;
    meaningEn: string;
    meaningHi: string;
    source?: string;
  } | null>(null);
  const [thought, setThought] = useState<{ title: string; body: string } | null>(null);
  const [festivals, setFestivals] = useState<Array<{ id: string; name: string; festivalDate: string }>>([]);
  const [tracker, setTracker] = useState<{
    today: { achievedMinutes: number; targetMinutes: number };
    streak: { currentStreak: number; longestStreak: number };
  } | null>(null);

  useEffect(() => {
    mobileApi
      .getHomeContent()
      .then((res) => {
        setShloka(res.dailyShloka);
        setThought(res.dailyThought);
        setFestivals(res.festivals);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (token) {
      mobileApi.getTrackerSummary(token).then(setTracker).catch(() => {});
    }
  }, [token]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.kicker}>{t.dailyShloka}</Text>
        <Text style={styles.sanskrit}>
          {shloka?.sanskritText ?? 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।'}
        </Text>
        <Text style={styles.meaning}>
          {lang === 'en' ? shloka?.meaningEn ?? t.dailyShlokaMeaning : shloka?.meaningHi ?? t.dailyShlokaMeaning}
        </Text>
      </View>

      {thought && (
        <View style={styles.card}>
          <Text style={styles.kicker}>{thought.title}</Text>
          <Text style={styles.meaning}>{thought.body}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.kicker}>{t.learningStreak}</Text>
        {tracker ? (
          <Text style={styles.title}>
            🔥 {tracker.streak.currentStreak} Day Streak • Today: {tracker.today.achievedMinutes}/
            {tracker.today.targetMinutes} min
          </Text>
        ) : (
          <Text style={styles.title}>{t.streakSubtitle}</Text>
        )}
      </View>

      {festivals.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.kicker}>UPCOMING FESTIVALS</Text>
          {festivals.map((f) => (
            <Text key={f.id} style={styles.meaning}>
              • {f.name} ({new Date(f.festivalDate).toLocaleDateString()})
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  kicker: { fontSize: 11, fontWeight: '700', color: COLORS.saffron, letterSpacing: 1 },
  sanskrit: { fontSize: 18, fontWeight: '700', color: COLORS.maroon, marginTop: 8 },
  title: { fontSize: 16, fontWeight: '600', color: COLORS.darkBrown, marginTop: 6, lineHeight: 22 },
  meaning: { fontSize: 14, color: COLORS.muted, marginTop: 8, lineHeight: 20 },
});
