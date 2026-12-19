import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../../src/auth';
import { MOBILE_LANGUAGES, useLanguage } from '../../src/i18n';
import { mobileApi } from '../../src/services/api';
import { COLORS } from '../../src/theme/colors';

export default function ProfileScreen() {
  const { lang, setLang, t } = useLanguage();
  const { token, user, referrals, signIn, register, signOut } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAuth() {
    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        await register({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          ...(referralCode.trim() ? { referralCode: referralCode.trim().toUpperCase() } : {}),
        });
      } else {
        await signIn(email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleShareReferral() {
    if (!referrals) return;
    const playStoreUrl = `https://play.google.com/store/apps/details?id=com.bhaktiapp.companion&referrer=${encodeURIComponent(`ref=${referrals.referralCode}`)}`;
    await Share.share({
      message: `Join Daily Devotional Companion with my referral code ${referrals.referralCode} and get +10 AI credits! ${playStoreUrl}`,
    });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t.profileTitle}</Text>
      <Text style={styles.subtitle}>{t.profileSubtitle}</Text>

      {/* Account & Referral Card */}
      <View style={styles.card}>
        {user ? (
          <>
            <Text style={styles.userName}>{user.fullName}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            {user.credits && (
              <Text style={styles.creditsText}>
                AI Credits: {user.credits.explanationCredits} explanations • {user.credits.imageCredits} quote images
              </Text>
            )}

            {referrals && (
              <View style={styles.referralBox}>
                <Text style={styles.referralTitle}>Refer & Earn AI Credits (10 + 25)</Text>
                <Text style={styles.referralDesc}>
                  Friend gets +{referrals.rewards.refereeBonusCredits} credits, you earn +{referrals.rewards.referrerBonusCredits} credits!
                </Text>
                <Text style={styles.referralCode}>Code: {referrals.referralCode}</Text>
                <Text style={styles.referralStats}>
                  Invited: {referrals.totalReferrals} • Earned: +{referrals.totalCreditsEarned} credits
                </Text>
                <Pressable style={styles.primaryBtn} onPress={handleShareReferral}>
                  <Text style={styles.primaryBtnText}>Share Play Store Invite</Text>
                </Pressable>
              </View>
            )}

            <Pressable style={styles.secondaryBtn} onPress={signOut}>
              <Text style={styles.secondaryBtnText}>Sign Out</Text>
            </Pressable>
            <Pressable
              style={[styles.secondaryBtn, { borderColor: '#B91C1C' }]}
              onPress={() => {
                Alert.alert(
                  'Delete Account',
                  'Permanently delete your account and personal reading data?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: async () => {
                        if (!token) return;
                        await mobileApi.deleteAccount(token);
                        signOut();
                      },
                    },
                  ],
                );
              }}
            >
              <Text style={[styles.secondaryBtnText, { color: '#B91C1C' }]}>Delete Account</Text>
            </Pressable>
          </>
        ) : (
          <View style={{ gap: 10 }}>
            <Text style={styles.sectionTitle}>{isRegister ? 'Create Account' : 'Sign In'}</Text>
            {error && <Text style={styles.error}>{error}</Text>}
            {isRegister && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Full Name"
                  value={fullName}
                  onChangeText={setFullName}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Referral Code (Optional - +10 AI credits)"
                  autoCapitalize="characters"
                  value={referralCode}
                  onChangeText={setReferralCode}
                />
              </>
            )}
            <TextInput
              style={styles.input}
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <Pressable style={styles.primaryBtn} onPress={handleAuth} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.primaryBtnText}>{isRegister ? 'Register' : 'Sign In'}</Text>
              )}
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={() => setIsRegister((r) => !r)}>
              <Text style={styles.secondaryBtnText}>
                {isRegister ? 'Already have an account? Sign In' : 'Need an account? Register'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Language Selector */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t.chooseLanguage}</Text>
        <View style={styles.langGrid}>
          {MOBILE_LANGUAGES.map((item) => {
            const active = lang === item.code;
            return (
              <Pressable
                key={item.code}
                style={[styles.langBtn, active && styles.langBtnActive]}
                onPress={() => setLang(item.code)}
              >
                <Text style={[styles.langText, active && styles.langTextActive]}>
                  {item.nativeLabel} ({item.label})
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 20, gap: 14 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.maroon },
  subtitle: { fontSize: 14, color: COLORS.muted },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.darkBrown },
  userName: { fontSize: 18, fontWeight: '700', color: COLORS.maroon },
  userEmail: { fontSize: 13, color: COLORS.muted },
  creditsText: { fontSize: 13, fontWeight: '600', color: COLORS.darkBrown, marginTop: 4 },
  referralBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gold,
    backgroundColor: '#FFF6E8',
    gap: 6,
  },
  referralTitle: { fontSize: 14, fontWeight: '700', color: COLORS.maroon },
  referralDesc: { fontSize: 12, color: COLORS.muted },
  referralCode: { fontSize: 15, fontWeight: '700', color: COLORS.darkBrown },
  referralStats: { fontSize: 12, color: COLORS.saffron, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.cream,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.saffron,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  secondaryBtnText: { color: COLORS.darkBrown, fontWeight: '600', fontSize: 13 },
  error: { color: '#B91C1C', fontSize: 13 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cream,
  },
  langBtnActive: { backgroundColor: COLORS.saffron, borderColor: COLORS.saffron },
  langText: { fontSize: 13, fontWeight: '600', color: COLORS.darkBrown },
  langTextActive: { color: '#FFFFFF' },
});
