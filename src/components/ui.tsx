import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Colors,
  KignetLabels,
  Spacing,
  Radius,
  FontSize,
} from '../constants/theme';
import { getSingerImageSource } from '../constants/singerImages';
import { Hymn, Singer } from '../types';

// ─── KignetBadge ──────────────────────────────────────────────────────────────
export function KignetBadge({
  kignet,
  small,
}: {
  kignet: string | null;
  small?: boolean;
}) {
  if (!kignet || !KignetLabels[kignet]) return null;
  const { amharic, color } = KignetLabels[kignet];
  return (
    <View
      style={[
        styles.badge,
        { borderColor: color, backgroundColor: color + '22' },
      ]}
    >
      <Text
        style={[styles.badgeText, { color }, small && styles.badgeTextSmall]}
      >
        {amharic}
      </Text>
    </View>
  );
}

// ─── HymnCard ─────────────────────────────────────────────────────────────────
interface HymnCardProps {
  hymn: Hymn;
  onPress: () => void;
  onFavoritePress: () => void;
  style?: ViewStyle;
}

export function HymnCard({
  hymn,
  onPress,
  onFavoritePress,
  style,
}: HymnCardProps) {
  const kignetColor =
    hymn.kignet && KignetLabels[hymn.kignet]
      ? KignetLabels[hymn.kignet].color
      : Colors.gold;

  return (
    <TouchableOpacity
      style={[styles.hymnCard, style]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Left accent bar */}
      {/* <View style={[styles.accentBar, { backgroundColor: kignetColor }]} /> */}

      <View style={styles.hymnCardContent}>
        {/* Number + Title */}
        <View style={styles.hymnCardTop}>
          {hymn.number != null && (
            <Text style={styles.hymnNumber}>
              {hymn.ethNumber || String(hymn.number)}
            </Text>
          )}
          <Text style={styles.hymnTitle} numberOfLines={2}>
            {hymn.title}
          </Text>
        </View>

        {/* Singer + Badge */}
        <View style={styles.hymnCardMeta}>
          <Text style={styles.hymnSinger} numberOfLines={1}>
            {hymn.singerTitle} {hymn.singerName}
          </Text>
          {hymn.kignet && <KignetBadge kignet={hymn.kignet} small />}
        </View>

        {/* Preview line */}
        {hymn.stanzas.length > 0 && (
          <Text style={styles.hymnPreview} numberOfLines={1}>
            {hymn.stanzas[0].split('\n')[0]}
          </Text>
        )}
      </View>

      {/* Favorite button */}
      <TouchableOpacity
        onPress={onFavoritePress}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        style={styles.favBtn}
      >
        <Ionicons
          name={hymn.isFavorite ? 'star' : 'star-outline'}
          size={20}
          color={hymn.isFavorite ? Colors.gold : Colors.textMuted}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// ─── SingerCard ───────────────────────────────────────────────────────────────
interface SingerCardProps {
  singer: Singer;
  onPress: () => void;
  style?: ViewStyle;
}

export function SingerCard({ singer, onPress, style }: SingerCardProps) {
  const initials = singer.name.charAt(0);
  const imageSource = getSingerImageSource(singer.imageFile);
  return (
    <TouchableOpacity
      style={[styles.singerCard, style]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.singerAvatar}>
        {imageSource ? (
          <Image
            source={imageSource}
            style={styles.singerAvatarImage}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.singerAvatarText}>{initials}</Text>
        )}
      </View>
      <View style={styles.singerCardInfo}>
        <Text style={styles.singerCardTitle}>{singer.title}</Text>
        <Text style={styles.singerCardName} numberOfLines={1}>
          {singer.name}
        </Text>
        {singer.nickname && (
          <Text style={styles.singerCardNick}>({singer.nickname})</Text>
        )}
      </View>
      <View style={styles.singerHymnCount}>
        <Text style={styles.singerHymnCountNum}>{singer.hymns.length}</Text>
        <Text style={styles.singerHymnCountLabel}>hymns</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────
export function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionHeaderSub}>{subtitle}</Text>}
      <View style={styles.sectionHeaderLine} />
    </View>
  );
}

// ─── FilterChip ───────────────────────────────────────────────────────────────
interface FilterChipProps {
  label: string;
  active: boolean;
  color?: string;
  onPress: () => void;
}

export function FilterChip({ label, active, onPress }: FilterChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        active
          ? { backgroundColor: Colors.gold + '26', borderColor: Colors.gold }
          : {
              backgroundColor: Colors.surface,
              borderColor: Colors.border + 'AA',
            },
      ]}
      activeOpacity={0.75}
    >
      <Text
        style={[
          styles.chipText,
          active ? { color: Colors.gold } : { color: Colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Badge
  badge: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  badgeTextSmall: {
    fontSize: FontSize.xs,
  },

  // HymnCard
  hymnCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  accentBar: {
    width: 4,
  },
  hymnCardContent: {
    flex: 1,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  hymnCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
  hymnNumber: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 3,
    minWidth: 22,
  },
  hymnTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
    flex: 1,
  },
  hymnCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  hymnSinger: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    flex: 1,
  },
  hymnPreview: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontStyle: 'italic',
    marginTop: 2,
  },
  favBtn: {
    paddingHorizontal: Spacing.md,
    justifyContent: 'center',
  },
  favIcon: {
    fontSize: 20,
    color: Colors.textMuted,
  },
  favIconActive: {
    color: Colors.gold,
  },

  // SingerCard
  singerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  singerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.gold + '33',
    borderWidth: 1.5,
    borderColor: Colors.gold + '88',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  singerAvatarImage: {
    width: '100%',
    height: '100%',
  },
  singerAvatarText: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  singerCardInfo: {
    flex: 1,
    gap: 2,
  },
  singerCardTitle: {
    color: Colors.gold,
    fontSize: FontSize.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  singerCardName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  singerCardNick: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
  },
  singerHymnCount: {
    alignItems: 'center',
  },
  singerHymnCountNum: {
    color: Colors.goldLight,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  singerHymnCountLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },

  // SectionHeader
  sectionHeader: {
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  sectionHeaderTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  sectionHeaderSub: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  sectionHeaderLine: {
    height: 1,
    backgroundColor: Colors.gold + '55',
    marginTop: Spacing.xs,
  },

  // Chip
  chip: {
    borderWidth: 1,
    borderRadius: Radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 88,
    height: 36,
    paddingHorizontal: Spacing.sm,
    alignSelf: 'flex-start',
    flexShrink: 0,
    backgroundColor: Colors.surface,
  },
  chipText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    lineHeight: 18,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
