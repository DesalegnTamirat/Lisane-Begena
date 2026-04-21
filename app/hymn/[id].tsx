import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
  Animated,
  PanResponder,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBegenaStore } from '../../src/store/begenaStore';
import { Colors, KignetLabels, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { KignetBadge } from '../../src/components/ui';
import { AudioPlayer } from '../../src/components/AudioPlayer';

export default function HymnDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const hymns = useBegenaStore(state => state.hymns);
  const favorites = useBegenaStore(state => state.favorites);
  const toggleFavorite = useBegenaStore(state => state.toggleFavorite);
  const getAdjacentHymnId = useBegenaStore(state => state.getAdjacentHymnId);
  const isPlaying = useBegenaStore(state => state.isPlaying);
  const stopAudio = useBegenaStore(state => state.stopAudio);
  
  const hymnRaw = hymns.find(h => h.id === id);
  const hymn = hymnRaw ? { ...hymnRaw, isFavorite: favorites.includes(id) } : undefined;

  const idRef = useRef(id);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Physics animation hooks
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Structural sync
  useEffect(() => {
    idRef.current = id;
  }, [id]);

  // Unmount cleanup protocol natively catching OS-level Back button unmounts
  useEffect(() => {
    return () => {
      // If the component is violently unmounted by the OS and the audio is strictly paused,
      // completely destroy the dormant audio allocation natively to prevent sticky MiniPlayers
      if (!isPlayingRef.current) {
        stopAudio();
      }
    };
  }, [stopAudio]);

  const handleSwipe = (direction: 'next' | 'prev') => {
    const currentId = idRef.current;
    const targetId = getAdjacentHymnId(currentId, direction);
    if (!targetId) return; // Prevent crashing safely at list boundaries

    const slideTo = direction === 'next' ? -50 : 50;

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: slideTo,
        duration: 120,
        useNativeDriver: true,
      })
    ]).start(() => {
      // Hot-swap router component payload Native state
      router.setParams({ id: targetId });
      
      // Micro-task deferment allows the React engine to inject the new lyrics nodes explicitly across the bridge before we yank them across the screen! Prevents visual glitching.
      setTimeout(() => {
        // Hard reset coordinates cleanly from opposite offset bounds
        slideAnim.setValue(-slideTo);
        fadeAnim.setValue(0);

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.spring(slideAnim, {
            toValue: 0,
            friction: 7,
            tension: 50,
            restDisplacementThreshold: 0.1, // Locks margin displacement precisely back to 0
            restSpeedThreshold: 0.1,
            useNativeDriver: true,
          })
        ]).start();
      }, 50);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gestureState) => {
         // Aggressively capture horizontal swipes BEFORE the ScrollView steals them vertically
         return Math.abs(gestureState.dx) > 30 && Math.abs(gestureState.dy) < 30;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -40) {
           handleSwipe('next');
        } else if (gestureState.dx > 40) {
           handleSwipe('prev');
        }
      }
    })
  ).current;

  if (!hymn) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Hymn not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>← Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const kignetColor = hymn.kignet && KignetLabels[hymn.kignet]
    ? KignetLabels[hymn.kignet].color
    : Colors.gold;

  const handleShare = async () => {
    const text = [
      hymn.title,
      `${hymn.singerTitle} ${hymn.singerName}`,
      '',
      ...hymn.stanzas,
    ].join('\n');
    await Share.share({ message: text, title: hymn.title });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.topBarActions}>
          <TouchableOpacity onPress={handleShare} style={styles.actionBtn}>
            <Ionicons name="share-outline" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => toggleFavorite(hymn.id)}
            style={styles.actionBtn}
          >
            <Ionicons
              name={hymn.isFavorite ? 'star' : 'star-outline'}
              size={20}
              color={hymn.isFavorite ? Colors.gold : Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <Animated.View
        style={{ flex: 1, opacity: fadeAnim, transform: [{ translateX: slideAnim }] }}
        {...panResponder.panHandlers}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hymn Header ── */}
          <View style={styles.hymnHeader}>
            {hymn.number != null && (
              <Text style={[styles.hymnNum, { color: kignetColor }]}>
                {hymn.ethNumber || String(hymn.number)}
              </Text>
            )}
            <Text style={styles.hymnTitle}>{hymn.title}</Text>
            {hymn.partNumber && (
              <Text style={styles.partNumber}>Part {hymn.partNumber}</Text>
            )}

            {/* Meta row */}
            <View style={styles.metaRow}>
              {/* Singer chip */}
              <TouchableOpacity
                style={styles.singerChip}
                onPress={() => router.push(`/singer/${hymn.singerId}`)}
              >
                <View style={[styles.singerDot, { backgroundColor: kignetColor }]} />
                <Text style={styles.singerChipText}>
                  {hymn.singerTitle} {hymn.singerName}
                </Text>
                <Ionicons name="chevron-forward" size={14} color={Colors.amber} />
              </TouchableOpacity>
            </View>

            {/* Kignet badge */}
            {hymn.kignet && <KignetBadge kignet={hymn.kignet} />}
          </View>

          {/* ── Lyrics ── */}
          <View style={styles.lyricsContainer}>
            {hymn.stanzas.map((stanza, si) => {
              // Check for repeat markers in the stanza
              const hasRepeat = stanza.includes('/፪/') || stanza.includes('/፫/') || stanza.includes('/፬/');
              const lines = stanza.split('\n');

              return (
                <View key={si} style={styles.stanza}>
                  {lines.map((line, li) => {
                    const isRepeatMarker = /^\/[፪፫፬]\//.test(line.trim());
                    return (
                      <Text
                        key={li}
                        style={[
                          styles.lyricLine,
                          isRepeatMarker && styles.repeatMarker,
                        ]}
                      >
                        {line}
                      </Text>
                    );
                  })}
                  {si < hymn.stanzas.length - 1 && (
                    <View style={[styles.stanzaDivider, { backgroundColor: kignetColor + '33' }]} />
                  )}
                </View>
              );
            })}
          </View>

          {/* Empty state */}
          {hymn.stanzas.length === 0 && (
            <View style={styles.noLyrics}>
              <Text style={styles.noLyricsText}>
                Lyrics not yet available. Parse begena.txt to populate hymn content.
              </Text>
            </View>
          )}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </Animated.View>

      {/* Bottom action bar */}
      {/* <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.favBarBtn, hymn.isFavorite && styles.favBarBtnActive]}
          onPress={() => toggleFavorite(hymn.id)}
        >
          <Ionicons
            name={hymn.isFavorite ? 'star' : 'star-outline'}
            size={20}
            color={Colors.gold}
          />
          <Text style={styles.favBarText}>
            {hymn.isFavorite ? 'Saved' : 'Save to Favorites'}
          </Text>
        </TouchableOpacity>
      </View> */}
      <View style={styles.audioPlayerContainer}>
        <AudioPlayer singerId={hymn.singerId} hymnId={hymn.id} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  notFoundText: {
    color: Colors.textSecondary,
    fontSize: FontSize.lg,
  },
  back: {
    color: Colors.amber,
    fontSize: FontSize.md,
  },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  backBtn: {
    padding: Spacing.xs,
  },
  backIcon: {
    color: Colors.amber,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  topBarActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    color: Colors.textSecondary,
    fontSize: 18,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },

  // Hymn header
  hymnHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.xs,
  },
  hymnNum: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    opacity: 0.8,
  },
  hymnTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: '800',
    lineHeight: 32,
  },
  partNumber: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  singerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  singerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  singerChipText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  singerArrow: {
    color: Colors.amber,
    fontSize: FontSize.sm,
  },

  // Lyrics
  lyricsContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  stanza: {
    gap: 2,
  },
  lyricLine: {
    color: Colors.textPrimary,
    fontSize: 18,
    lineHeight: 32,
    fontWeight: '400',
  },
  repeatMarker: {
    color: Colors.amber,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: Spacing.xs,
  },
  stanzaDivider: {
    height: 1,
    marginVertical: Spacing.md,
    borderRadius: 1,
    opacity: 0.6,
  },
  noLyrics: {
    padding: Spacing.lg,
    margin: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noLyricsText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Bottom bar
  bottomBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  favBarBtn: {
    backgroundColor: Colors.gold + '22',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.gold + '55',
  },
  favBarBtnActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  favBarText: {
    color: Colors.gold,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  audioPlayerContainer: {
    padding: Spacing.md,
    paddingTop: Spacing.xs,
    backgroundColor: Colors.background,
  },
});
