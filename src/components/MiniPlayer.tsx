import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';
import { useBegenaStore } from '../store/begenaStore';

const { width } = Dimensions.get('window');

export const MiniPlayer = () => {
  const activeHymnId = useBegenaStore(state => state.activeHymnId);
  const errorState = useBegenaStore(state => state.errorState);
  const isPlaying = useBegenaStore(state => state.isPlaying);
  const isLoading = useBegenaStore(state => state.isLoading);
  const position = useBegenaStore(state => state.position);
  const duration = useBegenaStore(state => state.duration);
  const playAudio = useBegenaStore(state => state.playAudio);
  const stopAudio = useBegenaStore(state => state.stopAudio);
  const getHymnById = useBegenaStore(state => state.getHymnById);

  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();

  // 1. Hide if nothing is actively loaded globally
  if (!activeHymnId) return null; 
  if (errorState !== 'NONE') return null; // Mask globally if structurally invalid

  // 2. Hide entirely if we are currently looking at the full-screen Hymn Lyrics view!
  // (Because that page already has its own large dedicated audio player built-in)
  if (segments[0] === 'hymn') return null;

  const hymn = getHymnById(activeHymnId);
  const progress = duration > 0 ? (position / duration) : 0;

  // Dynamically calculate bottom offset!
  // If we are currently rendering inside a (tabs) screen, push the player up above the tab bar.
  // If we are deep inside a stack (like a singer profile), the tab bar is hidden, so glue it to the safe bottom inset!
  const isTabsRoute = segments[0] === '(tabs)';
  
  const bottomOffset = isTabsRoute 
    ? 60 + Math.max(insets.bottom, Platform.OS === 'android' ? 16 : 0) + 12 
    : Math.max(insets.bottom, Spacing.lg);

  const handlePlayPause = () => {
    playAudio(activeHymnId);
  };

  const handleStop = () => {
    stopAudio();
  };

  const handleTap = () => {
    // Navigate back to the hymn screen if they tap the player
    router.push(`/hymn/${activeHymnId}`);
  };

  return (
    <View style={[styles.container, { bottom: bottomOffset }]}>
      {/* Tiny Progress Bar Top Edge */}
      <View style={styles.progressBarBg}>
         <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
      </View>

      <TouchableOpacity style={styles.content} activeOpacity={0.9} onPress={handleTap}>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{hymn?.title || 'Loading...'}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{hymn?.singerName || 'App Audio'}</Text>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={styles.btn} onPress={handlePlayPause} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Ionicons name={isPlaying ? "pause" : "play"} size={22} color={Colors.white} />
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={handleStop}>
             <Ionicons name="close" size={22} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  progressBarBg: {
    height: 2,
    backgroundColor: Colors.background,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.gold,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  btn: {
    padding: Spacing.xs,
  }
});
