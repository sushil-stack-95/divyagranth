import { useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../../src/auth';
import { mobileApi } from '../../src/services/api';
import { COLORS } from '../../src/theme/colors';

type AspectRatio = '1:1' | '9:16' | '16:9';

const THEMES = [
  { id: 'saffron', name: 'Saffron', bg: '#E58A24', text: '#FFF9EF', accent: '#FFD68A' },
  { id: 'maroon', name: 'Maroon', bg: '#722C32', text: '#FFF9EF', accent: '#C79A42' },
  { id: 'lotus', name: 'Lotus', bg: '#FFF3DF', text: '#30251F', accent: '#722C32' },
  { id: 'night', name: 'Night', bg: '#1C1613', text: '#F5EADC', accent: '#E58A24' },
];

export default function CreateScreen() {
  const { token, user, refreshProfile } = useAuth();
  const [quote, setQuote] = useState('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।');
  const [source, setSource] = useState('Bhagavad Gita 2.47');
  const [themeId, setThemeId] = useState('saffron');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [aiPrompt, setAiPrompt] = useState('Golden temple lamps and serene lotus petals');
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeTheme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  async function handleGenerateBackground() {
    if (!token) {
      setError('Please sign in on the Profile tab to generate AI backgrounds.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await mobileApi.generateBackground({ theme: aiPrompt, aspectRatio }, token);
      setBgImageUrl(res.imageUrl);
      await refreshProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI background');
    } finally {
      setLoading(false);
    }
  }

  async function handleShare() {
    await Share.share({
      message: `${quote}\n— ${source}\n\nShared via Daily Devotional Companion`,
    });
  }

  const previewRatio = aspectRatio === '1:1' ? 1 : aspectRatio === '9:16' ? 9 / 16 : 16 / 9;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>AI Quote Image Studio</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      {/* Preview Card */}
      <View
        style={[
          styles.previewBox,
          { backgroundColor: activeTheme.bg, aspectRatio: previewRatio },
        ]}
      >
        {bgImageUrl ? (
          <ImageBackground source={{ uri: bgImageUrl }} style={styles.bgImage} resizeMode="cover">
            <View style={styles.overlay}>
              <Text style={[styles.om, { color: activeTheme.accent }]}>ॐ</Text>
              <Text style={[styles.previewQuote, { color: '#FFFFFF' }]}>{quote}</Text>
              {source ? <Text style={[styles.previewSource, { color: activeTheme.accent }]}>— {source}</Text> : null}
            </View>
          </ImageBackground>
        ) : (
          <View style={styles.overlay}>
            <Text style={[styles.om, { color: activeTheme.accent }]}>ॐ</Text>
            <Text style={[styles.previewQuote, { color: activeTheme.text }]}>{quote}</Text>
            {source ? <Text style={[styles.previewSource, { color: activeTheme.accent }]}>— {source}</Text> : null}
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.card}>
        <Text style={styles.label}>Shloka / Quote</Text>
        <TextInput style={styles.input} multiline value={quote} onChangeText={setQuote} />

        <Text style={styles.label}>Source / Author</Text>
        <TextInput style={styles.input} value={source} onChangeText={setSource} />

        <Text style={styles.label}>Format</Text>
        <View style={styles.row}>
          {(['1:1', '9:16', '16:9'] as AspectRatio[]).map((r) => (
            <Pressable
              key={r}
              style={[styles.chip, aspectRatio === r && styles.chipActive]}
              onPress={() => setAspectRatio(r)}
            >
              <Text style={aspectRatio === r ? styles.chipTextActive : styles.chipText}>{r}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Theme</Text>
        <View style={styles.row}>
          {THEMES.map((t) => (
            <Pressable
              key={t.id}
              style={[styles.chip, themeId === t.id && styles.chipActive]}
              onPress={() => {
                setThemeId(t.id);
                setBgImageUrl(null);
              }}
            >
              <Text style={themeId === t.id ? styles.chipTextActive : styles.chipText}>{t.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>
          AI Background Prompt ({user?.credits?.imageCredits ?? 0} credits left)
        </Text>
        <TextInput style={styles.input} value={aiPrompt} onChangeText={setAiPrompt} />

        <Pressable style={styles.primaryBtn} onPress={handleGenerateBackground} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.primaryBtnText}>Generate AI Background</Text>
          )}
        </Pressable>

        <Pressable style={styles.secondaryBtn} onPress={handleShare}>
          <Text style={styles.secondaryBtnText}>Share Quote</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.maroon },
  previewBox: {
    width: '100%',
    maxHeight: 360,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  bgImage: { flex: 1, width: '100%', height: '100%' },
  overlay: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  om: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  previewQuote: { fontSize: 18, fontWeight: '700', textAlign: 'center', lineHeight: 26 },
  previewSource: { fontSize: 12, fontWeight: '600', marginTop: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.darkBrown },
  input: {
    backgroundColor: COLORS.cream,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cream,
  },
  chipActive: { backgroundColor: COLORS.saffron, borderColor: COLORS.saffron },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.darkBrown },
  chipTextActive: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  primaryBtn: { backgroundColor: COLORS.saffron, borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  secondaryBtnText: { color: COLORS.darkBrown, fontWeight: '600', fontSize: 13 },
  error: { color: '#B91C1C', fontSize: 13 },
});
