import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useBegenaStore } from '../../../src/store/begenaStore';
import { Colors, KignetLabels, Spacing, Radius, FontSize } from '../../../src/constants/theme';
import { getSingerImageSource } from '../../../src/constants/singerImages';
import { HymnCard, KignetBadge } from '../../../src/components/ui';
import { Ionicons } from '@expo/vector-icons';
import ImageViewing from 'react-native-image-viewing';

export default function SingerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const getSingerById = useBegenaStore(state => state.getSingerById);
  const getHymnsBySinger = useBegenaStore(state => state.getHymnsBySinger);
  const toggleFavorite = useBegenaStore(state => state.toggleFavorite);
  const favorites = useBegenaStore(state => state.favorites); // Tie interface reactivity explicitly natively
  const singer = getSingerById(id);
  const hymns = getHymnsBySinger(id);
  
  const [isViewerVisible, setIsViewerVisible] = React.useState(false);

  // Sync Hardware Back Buttons universally with internal Tab UI constraints
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        router.push('/(tabs)/library');
        return true; // Stop native cascading unmounts
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [router])
  );

  if (!singer) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Singer not found</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/library')}>
            <Text style={styles.backLink}>← Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const singerImage = getSingerImageSource(singer.imageFile);

  // Count hymns by kignet
  const kignetCounts: Record<string, number> = {};
  for (const h of hymns) {
    if (h.kignet) kignetCounts[h.kignet] = (kignetCounts[h.kignet] || 0) + 1;
  }

  const Header = () => (
    <View>
      {/* Top nav */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/library')} style={styles.backBtn}>
          {/* <Text style={styles.backIcon}>←</Text> */}
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
       
        </TouchableOpacity>
      </View>

      {/* Singer Hero */}
      <View style={styles.hero}>
        <TouchableOpacity 
          style={styles.avatar}
          activeOpacity={0.8}
          onPress={() => {
            if (singerImage) setIsViewerVisible(true);
          }}
        >
          {singerImage ? (
            <Image
              source={singerImage}
              style={styles.avatarImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.avatarText}>{singer.name.charAt(0)}</Text>
          )}
        </TouchableOpacity>
        <View style={styles.heroInfo}>
          <Text style={styles.singerTitle}>{singer.title}</Text>
          <Text style={styles.singerName}>{singer.name}</Text>
          {singer.nickname && (
            <Text style={styles.singerNick}>"{singer.nickname}"</Text>
          )}
          <View style={styles.hymnCountChip}>
            <Text style={styles.hymnCountText}>{hymns.length} hymns</Text>
          </View>
        </View>
      </View>

      {/* Kignet breakdown */}
      {Object.keys(kignetCounts).length > 0 && (
        <View style={styles.kignetRow}>
          {Object.entries(kignetCounts).map(([k, count]) => (
            <View key={k} style={styles.kignetChip}>
              <KignetBadge kignet={k} small />
              <Text style={styles.kignetCount}>{count}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.hymnListHeader}>Hymns by {singer.name}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {singerImage && (
        <ImageViewing
          images={[{ uri: Image.resolveAssetSource(singerImage as any).uri }]}
          imageIndex={0}
          visible={isViewerVisible}
          onRequestClose={() => setIsViewerVisible(false)}
          swipeToCloseEnabled={true}
          doubleTapToZoomEnabled={true}
        />
      )}
      <FlatList
        data={hymns}
        keyExtractor={(h) => h.id}
        renderItem={({ item }) => (
          <HymnCard
            hymn={item}
            onPress={() => router.push(`/hymn/${item.id}`)}
            onFavoritePress={() => toggleFavorite(item.id)}
            style={{ marginHorizontal: Spacing.lg }}
          />
        )}
        ListHeaderComponent={Header}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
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
  backLink: {
    color: Colors.amber,
    fontSize: FontSize.md,
  },

  // Top bar
  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  backBtn: { padding: Spacing.xs },
  backIcon: {
    color: Colors.amber,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },

  // Hero
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.gold + '22',
    borderWidth: 2,
    borderColor: Colors.gold + '77',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: Colors.gold,
    fontSize: FontSize.xxxl,
    fontWeight: '800',
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  singerTitle: {
    color: Colors.amber,
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  singerName: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: '800',
    lineHeight: 28,
  },
  singerNick: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontStyle: 'italic',
  },
  hymnCountChip: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.gold + '22',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.gold + '55',
    marginTop: 4,
  },
  hymnCountText: {
    color: Colors.gold,
    fontSize: FontSize.xs,
    fontWeight: '700',
  },

  // Kignet row
  kignetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  kignetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  kignetCount: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },

  hymnListHeader: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },

  listContent: {
    paddingBottom: Spacing.xxl,
  },
});
