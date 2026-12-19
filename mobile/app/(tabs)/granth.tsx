import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LibraryCategory, LibraryDocument, mobileApi } from '../../src/services/api';
import { COLORS } from '../../src/theme/colors';

export default function GranthScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<LibraryCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [documents, setDocuments] = useState<LibraryDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mobileApi
      .getCategories()
      .then(setCategories)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load categories'));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    mobileApi
      .getDocuments({ categoryId: selectedCategoryId, q: search.trim() || undefined })
      .then((res) => setDocuments(res.items))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load documents'))
      .finally(() => setLoading(false));
  }, [selectedCategoryId, search]);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search Aarti, Chalisa, Gita, Mantra..."
        placeholderTextColor={COLORS.muted}
        value={search}
        onChangeText={setSearch}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
        <Pressable
          style={[styles.chip, !selectedCategoryId && styles.chipActive]}
          onPress={() => setSelectedCategoryId(undefined)}
        >
          <Text style={[styles.chipText, !selectedCategoryId && styles.chipTextActive]}>All</Text>
        </Pressable>
        {categories.map((cat) => {
          const active = selectedCategoryId === cat.id;
          return (
            <Pressable
              key={cat.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedCategoryId(cat.id)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {error && <Text style={styles.error}>{error}</Text>}

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.saffron} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={documents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
          ListEmptyComponent={
            <Text style={styles.empty}>No published documents found in this category yet.</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.docCard}
              onPress={() =>
                router.push({ pathname: '/reader/[id]', params: { id: item.id, title: item.title } })
              }
            >
              <View style={styles.docHeader}>
                <Text style={styles.docTitle}>{item.title}</Text>
                <View style={[styles.badge, item.accessType === 'PREMIUM' && styles.badgePremium]}>
                  <Text style={styles.badgeText}>{item.accessType}</Text>
                </View>
              </View>
              <Text style={styles.docMeta}>
                {item.category.name} • {item.language}
              </Text>
              {item.description ? <Text style={styles.docDesc}>{item.description}</Text> : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, padding: 16 },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.darkBrown,
    marginBottom: 12,
  },
  catScroll: { flexGrow: 0, marginBottom: 14 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.saffron, borderColor: COLORS.saffron },
  chipText: { color: COLORS.darkBrown, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#FFFFFF' },
  docCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  docHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  docTitle: { fontSize: 16, fontWeight: '700', color: COLORS.maroon, flex: 1 },
  docMeta: { fontSize: 12, color: COLORS.gold, fontWeight: '600', marginTop: 4 },
  docDesc: { fontSize: 13, color: COLORS.muted, marginTop: 6 },
  badge: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgePremium: { backgroundColor: '#FCE7F3' },
  badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.darkBrown },
  error: { color: '#B91C1C', marginBottom: 10 },
  empty: { textAlign: 'center', color: COLORS.muted, marginTop: 32 },
});
