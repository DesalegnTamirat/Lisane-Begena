import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager,
  PanResponder,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBegenaStore } from '../../src/store/begenaStore';
import { Colors, KignetLabels, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { HymnCard, FilterChip, SingerCard } from '../../src/components/ui';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function LibraryScreen() {
  const router = useRouter();
  const {
    singers,
    searchQuery,
    filterKignet,
    filterSingerId,
    setSearchQuery,
    setFilterKignet,
    setFilterSingerId,
    clearFilters,
    toggleFavorite,
    getFilteredHymns,
  } = useBegenaStore();

  const [activeTab, setActiveTab] = useState<'hymns' | 'singers'>('hymns');
  const filtered = getFilteredHymns();
  const swipeX = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;

  const animateToTab = (nextTab: 'hymns' | 'singers', direction: 'left' | 'right') => {
    if (nextTab === activeTab) {
      Animated.spring(swipeX, {
        toValue: 0,
        useNativeDriver: true,
        speed: 18,
        bounciness: 0,
      }).start();
      return;
    }

    const outOffset = direction === 'left' ? -34 : 34;
    const inOffset = direction === 'left' ? 34 : -34;

    Animated.parallel([
      Animated.timing(swipeX, {
        toValue: outOffset,
        duration: 120,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 0.9,
        duration: 120,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setActiveTab(nextTab);
      swipeX.setValue(inOffset);

      Animated.parallel([
        Animated.timing(swipeX, {
          toValue: 0,
          duration: 190,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 190,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) =>
      Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 12,
    onPanResponderGrant: () => {
      swipeX.stopAnimation();
      contentOpacity.stopAnimation();
    },
    onPanResponderMove: (_, gestureState) => {
      const tracked = Math.max(-30, Math.min(30, gestureState.dx * 0.2));
      swipeX.setValue(tracked);
      contentOpacity.setValue(0.96);
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -40) {
        animateToTab('singers', 'left');
      } else if (gestureState.dx > 40) {
        animateToTab('hymns', 'right');
      } else {
        Animated.parallel([
          Animated.spring(swipeX, {
            toValue: 0,
            useNativeDriver: true,
            speed: 18,
            bounciness: 0,
          }),
          Animated.timing(contentOpacity, {
            toValue: 1,
            duration: 120,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]).start();
      }
    },
  });

  const hasFilters = searchQuery || filterKignet || filterSingerId;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ልሳነ-በገና</Text>
        <Text style={styles.headerSub}>የበገና መዝሙሮች ጥራዝ</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="search hymns"
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
        {/* {hasFilters ? (
          <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        ) : null} */}
      </View>

      {/* Kignet filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        contentContainerStyle={styles.chipsContent}
      >
        {Object.entries(KignetLabels).map(([key, { amharic, color }]) => (
          <FilterChip
            key={key}
            label={amharic}
            active={filterKignet === key}
            color={color}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setFilterKignet(filterKignet === key ? null : key);
            }}
          />
        ))}
      </ScrollView>

      {/* Tab switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'hymns' && styles.tabActive]}
          onPress={() => animateToTab('hymns', 'right')}
        >
          <Text style={[styles.tabText, activeTab === 'hymns' && styles.tabTextActive]}>
            መዝሙሮች ({filtered.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'singers' && styles.tabActive]}
          onPress={() => animateToTab('singers', 'left')}
        >
          <Text style={[styles.tabText, activeTab === 'singers' && styles.tabTextActive]}>
            ዘማሪዎች ({singers.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <Animated.View
        style={[styles.contentArea, { transform: [{ translateX: swipeX }], opacity: contentOpacity }]}
        {...panResponder.panHandlers}
      >
        {activeTab === 'hymns' ? (
          <FlatList
            data={filtered}
            keyExtractor={(h) => h.id}
            renderItem={({ item }) => (
              <HymnCard
                hymn={item}
                onPress={() => router.push(`/hymn/${item.id}`)}
                onFavoritePress={() => toggleFavorite(item.id)}
              />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<EmptyState query={searchQuery} />}
          />
        ) : (
          <FlatList
            data={singers}
            keyExtractor={(s) => s.id}
            renderItem={({ item }) => (
              <SingerCard
                singer={item}
                onPress={() => router.push(`/singer/${item.id}`)}
              />
            )}
            contentContainerStyle={styles.list}
          />
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="musical-notes-outline" size={48} color={Colors.textMuted} />
      <Text style={styles.emptyText}>
        {query ? `No hymns matching "${query}"` : 'No hymns match your filters'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  headerTitle: {
    color: Colors.gold,
    fontSize: FontSize.xxl,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerSub: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: Spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  clearIcon: {
    color: Colors.textMuted,
    fontSize: FontSize.md,
  },
  clearBtn: {
    backgroundColor: Colors.amber + '22',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.amber + '55',
  },
  clearBtnText: {
    color: Colors.amber,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  chipsRow: {
    height: 52,
    marginBottom: 2,
    flexGrow: 0,
  },
  chipsContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    paddingVertical: 0,
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: Spacing.lg,
    marginBottom: 0,
  },
  tab: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginRight: Spacing.md,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.gold,
  },
  tabText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  tabTextActive: {
    color: Colors.gold,
  },
  contentArea: {
    flex: 1,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  singerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  singerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.gold + '22',
    borderWidth: 1.5,
    borderColor: Colors.gold + '66',
    alignItems: 'center',
    justifyContent: 'center',
  },
  singerAvatarText: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  singerInfo: { flex: 1, gap: 1 },
  singerTitle: {
    color: Colors.amber,
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  singerName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  singerNick: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
  },
  singerCount: { alignItems: 'center' },
  singerCountNum: {
    color: Colors.goldLight,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  singerCountLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
    gap: Spacing.md,
  },
  emptyIcon: { fontSize: 48 },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
  },
});
