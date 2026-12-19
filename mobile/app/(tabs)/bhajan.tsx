import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/auth';
import { mobileApi } from '../../src/services/api';
import { COLORS } from '../../src/theme/colors';

interface Track {
  id: string;
  title: string;
  artist?: string;
  category: string;
  language: string;
  durationSec: number;
}

export default function BhajanScreen() {
  const { token } = useAuth();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState<{ title: string; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    mobileApi
      .getAudioTracks(category)
      .then(setTracks)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load bhajans'))
      .finally(() => setLoading(false));
  }, [category]);

  async function handleSelectTrack(track: Track) {
    setError(null);
    try {
      const { streamUrl } = await mobileApi.getAudioStreamUrl(track.id, token);
      setActiveTrack({ title: track.title, url: streamUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to stream audio');
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {[undefined, 'Aarti', 'Bhajan', 'Mantra'].map((cat) => (
          <Pressable
            key={cat || 'all'}
            style={[styles.chip, category === cat && styles.chipActive]}
            onPress={() => setCategory(cat)}
          >
            <Text style={category === cat ? styles.chipTextActive : styles.chipText}>{cat || 'All'}</Text>
          </Pressable>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {activeTrack && (
        <View style={styles.nowPlaying}>
          <Text style={styles.nowTitle}>▶ {activeTrack.title}</Text>
          <Text style={styles.nowUrl} numberOfLines={1}>
            Stream ready: {activeTrack.url}
          </Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.saffron} style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={tracks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 10, paddingBottom: 20 }}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => handleSelectTrack(item)}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>
                {item.category} • {item.language} • {item.artist || 'Satsang'}
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, padding: 16 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipActive: { backgroundColor: COLORS.saffron, borderColor: COLORS.saffron },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.darkBrown },
  chipTextActive: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  nowPlaying: { backgroundColor: '#FFF3DF', borderColor: COLORS.saffron, borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  nowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.maroon },
  nowUrl: { fontSize: 11, color: COLORS.muted, marginTop: 4 },
  card: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 12, padding: 14 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.maroon },
  cardMeta: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  error: { color: '#B91C1C', marginBottom: 10 },
});
