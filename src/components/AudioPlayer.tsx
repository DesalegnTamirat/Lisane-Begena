import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';
import { useBegenaStore } from '../store/begenaStore';

interface AudioPlayerProps {
  singerId: string;
  hymnId: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  singerId,
  hymnId,
}) => {
  const activeHymnId = useBegenaStore((state) => state.activeHymnId);
  const isPlaying = useBegenaStore((state) => state.isPlaying);
  const isLoaded = useBegenaStore((state) => state.isLoaded);
  const isLoading = useBegenaStore((state) => state.isLoading);
  const position = useBegenaStore((state) => state.position);
  const duration = useBegenaStore((state) => state.duration);
  const errorState = useBegenaStore((state) => state.errorState);
  const errorMessage = useBegenaStore((state) => state.errorMessage);
  const playAudio = useBegenaStore((state) => state.playAudio);
  const seekAudio = useBegenaStore((state) => state.seekAudio);

  const [isSliding, setIsSliding] = React.useState(false);
  const [localSeekPos, setLocalSeekPos] = React.useState(0);

  // Check if THIS specific component is the globally active audio
  const isActive = activeHymnId === hymnId;
  const showLoading = isActive && isLoading;
  const isPlayingLive = isActive && isPlaying;
  const livePosition = isSliding ? localSeekPos : isActive ? position : 0;
  const liveDuration = isActive ? duration : 0;

  const progress = liveDuration > 0 ? livePosition / liveDuration : 0;

  const handlePlay = () => {
    playAudio(hymnId);
  };

  const onSlidingStart = (val: number) => {
    if (!isActive || !isLoaded) return;
    setIsSliding(true);
    setLocalSeekPos(val * liveDuration);
  };

  const onSlidingChange = (val: number) => {
    if (!isActive || !isLoaded) return;
    setLocalSeekPos(val * liveDuration);
  };

  const onSlidingComplete = async (value: number) => {
    if (isActive && isLoaded) {
      await seekAudio(value);
    }
    setIsSliding(false);
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isActive && errorState !== 'NONE') {
    const isNetwork = errorState === 'NETWORK';
    return (
      <TouchableOpacity
        style={[
          styles.container,
          {
            borderColor: Colors.amber + '55',
            backgroundColor: Colors.amber + '11',
            opacity: 1,
          },
        ]}
        onPress={handlePlay}
        activeOpacity={0.7}
      >
        <Ionicons
          name={isNetwork ? 'wifi-outline' : 'information-circle-outline'}
          size={26}
          color={Colors.amber}
        />
        <Text
          style={[styles.errorText, { color: Colors.amber, fontWeight: '600' }]}
        >
          {errorState === 'NOT_FOUND' && (
            <Text style={styles.errorSubText}>
              የመዝሙሩ ኦዲዮ ገና አልተካተተም በቅርቡ ይካተታል
            </Text>
          )}
          {errorState === 'NETWORK' && (
            <Text style={styles.errorSubText}>ይሄን ዝማሬ ለመስማት ኢንተርኔቶን ያብሩ</Text>
          )}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, isActive && styles.activeContainer]}>
      <TouchableOpacity
        style={[styles.playBtn, isActive && styles.playBtnActive]}
        onPress={handlePlay}
        disabled={showLoading}
      >
        {showLoading ? (
          <ActivityIndicator color={Colors.gold} size="small" />
        ) : (
          <Ionicons
            name={isPlayingLive ? 'pause' : 'play'}
            size={26}
            color={isActive ? Colors.gold : Colors.textMuted}
            iconStyle={{ marginLeft: isPlayingLive ? 0 : 3 }}
          />
        )}
      </TouchableOpacity>

      <View style={styles.timelineContainer}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={1}
          value={progress}
          minimumTrackTintColor={isActive ? Colors.gold : Colors.border}
          maximumTrackTintColor={Colors.border}
          thumbTintColor={isActive ? Colors.amber : Colors.border}
          onSlidingStart={onSlidingStart}
          onValueChange={onSlidingChange}
          onSlidingComplete={onSlidingComplete}
          disabled={!isActive || !isLoaded || showLoading}
        />
        <View style={styles.timeLabels}>
          <Text style={[styles.timeText, isActive && styles.timeTextActive]}>
            {formatTime(livePosition)}
          </Text>
          <Text style={[styles.timeText, isActive && styles.timeTextActive]}>
            {formatTime(liveDuration)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.background,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
    opacity: 0.7, // Dormant look
  },
  activeContainer: {
    opacity: 1,
    borderColor: Colors.gold + '55',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.border,
    borderWidth: 1,
    borderColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  playBtnActive: {
    backgroundColor: Colors.gold + '22',
    borderColor: Colors.gold + '55',
  },
  errorText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    marginLeft: Spacing.md,
    fontStyle: 'italic',
    flexShrink: 1,
  },
  errorSubText: {
    color: Colors.amber,
    fontSize: FontSize.sm,
    marginTop: 4,
    lineHeight: 18,
  },
  timelineContainer: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 6,
  },
  slider: {
    width: '100%',
    height: 40,
    marginLeft: -10,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    marginTop: -8,
  },
  timeText: {
    color: Colors.border,
    fontSize: FontSize.xs,
    fontVariant: ['tabular-nums'],
  },
  timeTextActive: {
    color: Colors.textMuted,
  },
});
