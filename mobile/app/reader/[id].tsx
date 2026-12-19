import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { saveReadingProgress } from '../../src/db/sqlite';
import { mobileApi } from '../../src/services/api';
import { COLORS } from '../../src/theme/colors';

export default function ReaderScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const router = useRouter();
  const [viewUrl, setViewUrl] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Contextual AI Explain modal
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [aiLang, setAiLang] = useState<'hi' | 'en' | 'hinglish'>('hi');
  const [aiOutput, setAiOutput] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    mobileApi
      .getViewUrl(id)
      .then((res) => setViewUrl(res.viewUrl))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to open PDF'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (id && title) {
      saveReadingProgress(id, 'admin', title, page, 0).catch(() => {});
    }
  }, [id, title, page]);

  async function handleExplain() {
    if (!selectedText.trim()) return;
    setAiLoading(true);
    setAiOutput(null);
    try {
      // Uses authenticated token once user signs in on Profile
      const res = await mobileApi.explainText(
        { text: selectedText.trim(), language: aiLang, contextTitle: title },
        '',
      );
      setAiOutput(res.output);
    } catch (err) {
      setAiOutput(err instanceof Error ? err.message : 'Sign in required for AI Explain Simply');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <View style={[styles.container, darkMode && styles.darkBg]}>
      <View style={styles.toolbar}>
        <Pressable onPress={() => router.back()} style={styles.toolBtn}>
          <Text style={styles.toolText}>Back</Text>
        </Pressable>
        <Text style={[styles.title, darkMode && styles.darkText]} numberOfLines={1}>
          {title || 'Reader'}
        </Text>
        <Pressable onPress={() => setDarkMode((d) => !d)} style={styles.toolBtn}>
          <Text style={styles.toolText}>{darkMode ? 'Light' : 'Dark'}</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.saffron} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <View style={styles.readerBody}>
          <Text style={[styles.meta, darkMode && styles.darkText]}>
            Signed PDF Stream Ready • Page {page}
          </Text>
          <Text style={styles.urlHint} numberOfLines={2}>
            {viewUrl}
          </Text>
          <View style={styles.pageControls}>
            <Pressable style={styles.actionBtn} onPress={() => setPage((p) => Math.max(1, p - 1))}>
              <Text style={styles.actionText}>Prev Page</Text>
            </Pressable>
            <Pressable style={styles.actionBtn} onPress={() => setPage((p) => p + 1)}>
              <Text style={styles.actionText}>Next Page</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Contextual Selection Bar */}
      <View style={styles.contextBar}>
        {['Copy', 'Bookmark', 'Highlight', 'Explain', 'Translate', 'Create Image'].map((action) => (
          <Pressable
            key={action}
            style={styles.contextChip}
            onPress={() => {
              if (action === 'Explain' || action === 'Translate') {
                setAiModalVisible(true);
              }
            }}
          >
            <Text style={styles.contextText}>{action}</Text>
          </Pressable>
        ))}
      </View>

      <Modal visible={aiModalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>AI Explain Simply</Text>
            <TextInput
              style={styles.input}
              multiline
              numberOfLines={3}
              placeholder="Paste or type shloka text..."
              value={selectedText}
              onChangeText={setSelectedText}
            />
            <View style={styles.langRow}>
              {(['hi', 'en', 'hinglish'] as const).map((lang) => (
                <Pressable
                  key={lang}
                  style={[styles.langChip, aiLang === lang && styles.langChipActive]}
                  onPress={() => setAiLang(lang)}
                >
                  <Text style={aiLang === lang ? styles.actionText : styles.toolText}>
                    {lang.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
            <ScrollView style={{ maxHeight: 180 }}>
              {aiLoading ? (
                <ActivityIndicator color={COLORS.saffron} />
              ) : aiOutput ? (
                <Text style={styles.aiOutput}>{aiOutput}</Text>
              ) : null}
            </ScrollView>
            <View style={styles.pageControls}>
              <Pressable style={styles.toolBtn} onPress={() => setAiModalVisible(false)}>
                <Text style={styles.toolText}>Close</Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={handleExplain}>
                <Text style={styles.actionText}>Explain</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, paddingTop: 44 },
  darkBg: { backgroundColor: '#1C1613' },
  darkText: { color: '#F5EADC' },
  toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  title: { flex: 1, fontSize: 16, fontWeight: '700', color: COLORS.maroon },
  toolBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border },
  toolText: { color: COLORS.darkBrown, fontWeight: '600', fontSize: 13 },
  readerBody: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  meta: { fontSize: 16, fontWeight: '700', color: COLORS.darkBrown },
  urlHint: { fontSize: 11, color: COLORS.muted, marginTop: 8, textAlign: 'center' },
  pageControls: { flexDirection: 'row', gap: 12, marginTop: 18 },
  actionBtn: { backgroundColor: COLORS.saffron, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 8 },
  actionText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  contextBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 12, borderTopWidth: 1, borderColor: COLORS.border },
  contextChip: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  contextText: { fontSize: 12, fontWeight: '600', color: COLORS.maroon },
  error: { color: '#B91C1C', padding: 20, textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.cream, borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 20, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.maroon },
  input: { backgroundColor: '#FFF', borderColor: COLORS.border, borderWidth: 1, borderRadius: 8, padding: 10, minHeight: 70 },
  langRow: { flexDirection: 'row', gap: 8 },
  langChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border },
  langChipActive: { backgroundColor: COLORS.saffron, borderColor: COLORS.saffron },
  aiOutput: { fontSize: 14, color: COLORS.darkBrown, lineHeight: 20 },
});
