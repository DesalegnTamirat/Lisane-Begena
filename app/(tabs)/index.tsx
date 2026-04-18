import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useBegenaStore } from '../../src/store/begenaStore';
import { Colors, KignetLabels, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { getSingerImageSource } from '../../src/constants/singerImages';
import { KignetBadge } from '../../src/components/ui';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Daily featured hymn (index based on day of year)
function getDailyHymnIndex(totalHymns: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = Number(now) - Number(start);
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return dayOfYear % (totalHymns || 1);
}

export default function HomeScreen() {
  const router = useRouter();
  const { hymns, singers, toggleFavorite, getFilteredHymns } = useBegenaStore();

  const allHymns = getFilteredHymns(); // no filters = all
  const dailyIdx = getDailyHymnIndex(hymns.length);
  const dailyHymn = hymns[dailyIdx];

  // Group hymns by kignet for quick stats
  const kignetCounts: Record<string, number> = {};
  for (const h of hymns) {
    if (h.kignet) kignetCounts[h.kignet] = (kignetCounts[h.kignet] || 0) + 1;
  }

  // Recent: last 5 hymns (or first 5 if few)
  const recentHymns = hymns.slice(0, 5);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Hero Header ── */}
        <View style={styles.hero}>
          <Text style={styles.heroSubtitle}>ዐሥር አውታር ባለው</Text>
          <Text style={styles.heroTitle}>ልሳነ-በገና</Text>
          <Text style={styles.heroTag}>
            The Sacred Instrument in Your Pocket
          </Text>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <StatBadge value={hymns.length} label="Hymns" />
            <View style={styles.statDivider} />
            <StatBadge value={singers.length} label="Singers" />
            <View style={styles.statDivider} />
            <StatBadge value={Object.keys(KignetLabels).length} label="Modes" />
          </View>
        </View>

        {/* ── Daily Hymn ── */}
        {dailyHymn ? (
          <View style={styles.section}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                marginBottom: Spacing.md,
              }}
            >
              <Ionicons
                name="sparkles"
                size={16}
                color={Colors.textSecondary}
              />
              <Text style={[styles.sectionLabel, { marginBottom: 0 }]}>
                መዝሙር ዛሬ · Daily Hymn
              </Text>
            </View>
            <TouchableOpacity
              style={styles.dailyCard}
              onPress={() => router.push(`/hymn/${dailyHymn.id}`)}
              activeOpacity={0.85}
            >
              <View style={styles.dailyGlow} />
              <KignetBadge kignet={dailyHymn.kignet} />
              <Text style={styles.dailyTitle}>{dailyHymn.title}</Text>
              <Text style={styles.dailySinger}>
                {dailyHymn.singerTitle} {dailyHymn.singerName}
              </Text>
              {dailyHymn.stanzas.length > 0 && (
                <Text style={styles.dailyPreview} numberOfLines={3}>
                  {dailyHymn.stanzas[0].split('\n').slice(0, 3).join('\n')}
                </Text>
              )}
              <View style={styles.dailyFooter}>
                <TouchableOpacity
                  onPress={() => toggleFavorite(dailyHymn.id)}
                  style={[
                    styles.dailyFavBtn,
                    { flexDirection: 'row', alignItems: 'center', gap: 6 },
                  ]}
                >
                  <Ionicons
                    name={dailyHymn.isFavorite ? 'star' : 'star-outline'}
                    size={16}
                    color={Colors.gold}
                  />
                  <Text style={styles.dailyFavText}>
                    {dailyHymn.isFavorite ? 'Saved' : 'Save'}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.dailyReadMore}>Read full lyrics →</Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* ── Browse by Kignet ── */}
        <View style={styles.section}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginBottom: Spacing.md,
            }}
          >
            <Ionicons
              name="musical-notes"
              size={18}
              color={Colors.textSecondary}
            />
            <Text style={[styles.sectionLabel, { marginBottom: 0 }]}>
              Browse by Kignet
            </Text>
          </View>
          <View style={styles.kignetGrid}>
            {Object.entries(KignetLabels).map(([key, { amharic, label, color }]) => (
              <TouchableOpacity
                key={key}
                style={styles.kignetCard}
                onPress={() => router.push({ pathname: '/(tabs)/library', params: { kignet: key } })}
                activeOpacity={0.8}
              >
                <Text style={styles.kignetAmharic}>{amharic}</Text>
                <Text style={styles.kignetLabel}>{label}</Text>
                <Text style={styles.kignetCount}>{kignetCounts[key] || 0}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Featured Singers ── */}
        <View style={styles.section}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginBottom: Spacing.md,
            }}
          >
            <Ionicons name="people" size={18} color={Colors.textSecondary} />
            <Text style={[styles.sectionLabel, { marginBottom: 0 }]}>
              Featured Singers
            </Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {singers.slice(0, 8).map((s) => {
              const singerImage = getSingerImageSource(s.imageFile);
              return (
                <TouchableOpacity
                  key={s.id}
                  style={styles.singerChip}
                  onPress={() => router.push(`/singer/${s.id}`)}
                  activeOpacity={0.8}
                >
                  <View style={styles.singerChipAvatar}>
                    {singerImage ? (
                      <Image
                        source={singerImage}
                        style={styles.singerChipImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.singerChipInitial}>{s.name.charAt(0)}</Text>
                    )}
                  </View>
                  <Text style={styles.singerChipName} numberOfLines={2}>{s.name}</Text>
                  <Text style={styles.singerChipCount}>{s.hymns.length} hymns</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBadge({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Hero
  hero: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  heroSubtitle: {
    color: Colors.amber,
    fontSize: FontSize.sm,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    color: Colors.gold,
    fontSize: FontSize.xxxl,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: Colors.gold + '55',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  heroTag: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stat: { alignItems: 'center' },
  statValue: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
  },

  // Section
  section: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  sectionLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },

  // Daily hymn card
  dailyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gold + '44',
    overflow: 'hidden',
    gap: Spacing.sm,
  },
  dailyGlow: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.gold + '15',
  },
  dailyTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: '700',
    lineHeight: 30,
  },
  dailySinger: {
    color: Colors.amber,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  dailyPreview: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    lineHeight: 24,
    fontStyle: 'italic',
  },
  dailyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  dailyFavBtn: {
    backgroundColor: Colors.gold + '22',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  dailyFavText: {
    color: Colors.gold,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  dailyReadMore: {
    color: Colors.amber,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },

  // Kignet grid
  kignetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  kignetCard: {
    width: (width - Spacing.lg * 2 - Spacing.sm * 2) / 3,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  kignetAmharic: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  kignetLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  kignetCount: {
    color: Colors.gold,
    fontSize: FontSize.xs,
    fontWeight: '700',
  },

  // Singer chips
  singerChip: {
    alignItems: 'center',
    width: 90,
    marginRight: Spacing.sm,
    gap: Spacing.xs,
  },
  singerChipAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.gold + '22',
    borderWidth: 1.5,
    borderColor: Colors.gold + '66',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  singerChipImage: {
    width: '100%',
    height: '100%',
  },
  singerChipInitial: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  singerChipName: {
    color: Colors.textPrimary,
    fontSize: FontSize.xs,
    textAlign: 'center',
    fontWeight: '600',
  },
  singerChipCount: {
    color: Colors.textMuted,
    fontSize: 10,
  },
});
