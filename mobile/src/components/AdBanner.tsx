import React from 'react';
import { Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

interface MobileAdBannerProps {
  isPremium?: boolean;
  adUnitId?: string;
}

/**
 * AdMob-ready banner wrapper for the mobile app.
 * Automatically hides ads for Premium subscribers.
 * Once `react-native-google-mobile-ads` is installed and an AdMob App ID + Unit ID
 * are configured in `app.json`, swap the placeholder below with `<BannerAd />`.
 */
export function MobileAdBanner({ isPremium, adUnitId }: MobileAdBannerProps) {
  if (isPremium || !adUnitId) {
    return null;
  }

  return (
    <View
      style={{
        marginVertical: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E5D8C5',
        backgroundColor: COLORS.cream,
        alignItems: 'center',
      }}
    >
      <Text style={{ fontSize: 10, color: '#8C7A6E' }}>Sponsored Ad ({adUnitId})</Text>
    </View>
  );
}
