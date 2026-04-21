import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Platform,
  UIManager,
  PanResponder,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBegenaStore } from '../../src/store/begenaStore';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { HymnCard, SingerCard } from '../../src/components/ui';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function LibraryScreen() {
  const router = useRouter();
  const singers = useBegenaStore(state => state.singers);
  const searchQuery = useBegenaStore(state => state.searchQuery);
  const favorites = useBegenaStore(state => state.favorites);
  const setSearchQuery = useBegenaStore(state => state.setSearchQuery);
  const toggleFavorite = useBegenaStore(state => state.toggleFavorite);
  const getFilteredHymns = useBegenaStore(state => state.getFilteredHymns);

  // Strictly reset the search field when the screen boundary is physically breached
  useFocusEffect(
    React.useCallback(() => {
      return () => {
        setSearchQuery('');
      };
    }, [setSearchQuery])
  );

  const [activeTab, setActiveTab] = useState<'singers' | 'hymns'>('singers');
  const activeTabRef = useRef<'singers' | 'hymns'>('singers');
  const filtered = getFilteredHymns();

  const filteredSingers = React.useMemo(() => {
    if (!searchQuery) return singers;
    const q = searchQuery.toLowerCase();
    return singers.filter(s => 
      s.name.toLowerCase().includes(q) || 
      (s.nickname && s.nickname.toLowerCase().includes(q)) || 
      s.title.toLowerCase().includes(q)
    );
  }, [singers, searchQuery]);

  const windowWidth = Dimensions.get('window').width;
  const swipeX = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;

  const setActiveTabState = (nextTab: 'hymns' | 'singers') => {
    activeTabRef.current = nextTab;
    setActiveTab(nextTab);
  };

  const getSwipePreviewTab = (trackedX: number) => {
    if (activeTabRef.current === 'singers') {
      return trackedX <= -windowWidth / 2 ? 'hymns' : 'singers';
    }
    return trackedX >= -windowWidth / 2 ? 'singers' : 'hymns';
  };

  const animateToTab = (nextTab: 'hymns' | 'singers') => {
    const targetX = nextTab === 'singers' ? 0 : -windowWidth;
    activeTabRef.current = nextTab;

    Animated.parallel([
      Animated.timing(swipeX, {
        toValue: targetX,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setActiveTab(nextTab);
    });
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) =>
      Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
      Math.abs(gestureState.dx) > 12,
    onPanResponderGrant: () => {
      swipeX.stopAnimation();
      contentOpacity.stopAnimation();
    },
    onPanResponderMove: (_, gestureState) => {
      const startX = activeTabRef.current === 'singers' ? 0 : -windowWidth;
      const tracked = Math.max(
        -windowWidth,
        Math.min(0, startX + gestureState.dx),
      );
      swipeX.setValue(tracked);
      contentOpacity.setValue(0.96);
      
      // Removed destructive JS thread locking here! The GPU instantly processes colors below.
    },
    onPanResponderRelease: (_, gestureState) => {
      const startX = activeTabRef.current === 'singers' ? 0 : -windowWidth;
      const tracked = Math.max(
        -windowWidth,
        Math.min(0, startX + gestureState.dx),
      );

      if (gestureState.dx < -40 && activeTabRef.current === 'singers') {
        animateToTab('hymns');
      } else if (gestureState.dx > 40 && activeTabRef.current === 'hymns') {
        animateToTab('singers');
      } else {
        const finalTab = getSwipePreviewTab(tracked);
        animateToTab(finalTab);
      }
    },
  });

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
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>
        {/* {hasFilters ? (
          <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        ) : null} */}
      </View>

      {/* Tab switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => animateToTab('singers')}
          activeOpacity={0.8}
        >
          <Animated.View style={[{ borderBottomWidth: 2 }, { borderBottomColor: swipeX.interpolate({
            inputRange: [-windowWidth, -windowWidth/2, 0],
            outputRange: ['transparent', 'transparent', Colors.gold],
            extrapolate: 'clamp'
          }) }]}>
            <View>
              <Text style={[styles.tabText, { color: Colors.textMuted }]}>
                ዘማሪዎች ({filteredSingers.length})
              </Text>
              <Animated.Text
                style={[
                  styles.tabText,
                  { 
                    color: Colors.gold,
                    position: 'absolute',
                    opacity: swipeX.interpolate({
                      inputRange: [-windowWidth, 0],
                      outputRange: [0, 1],
                      extrapolate: 'clamp'
                    })
                  }
                ]}
              >
                ዘማሪዎች ({filteredSingers.length})
              </Animated.Text>
            </View>
          </Animated.View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => animateToTab('hymns')}
          activeOpacity={0.8}
        >
          <Animated.View style={[{ borderBottomWidth: 2 }, { borderBottomColor: swipeX.interpolate({
            inputRange: [-windowWidth, -windowWidth/2, 0],
            outputRange: [Colors.gold, 'transparent', 'transparent'],
            extrapolate: 'clamp'
          }) }]}>
            <View>
              <Text style={[styles.tabText, { color: Colors.textMuted }]}>
                መዝሙሮች ({filtered.length})
              </Text>
              <Animated.Text
                style={[
                  styles.tabText,
                  { 
                    color: Colors.gold,
                    position: 'absolute',
                    opacity: swipeX.interpolate({
                      inputRange: [-windowWidth, 0],
                      outputRange: [1, 0],
                      extrapolate: 'clamp'
                    })
                  }
                ]}
              >
                መዝሙሮች ({filtered.length})
              </Animated.Text>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <Animated.View
        style={[styles.contentArea, { opacity: contentOpacity }]}
        {...panResponder.panHandlers}
      >
        <Animated.View
          style={[
            styles.pagesRow,
            { width: windowWidth * 2, transform: [{ translateX: swipeX }] },
          ]}
        >
          <View style={[styles.page, { width: windowWidth }]}>
            <FlatList
              data={filteredSingers}
              keyExtractor={(s) => s.id}
              renderItem={({ item }) => (
                <SingerCard
                  singer={item}
                  onPress={() => router.push(`/singer/${item.id}`)}
                />
              )}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<EmptyState query={searchQuery} type="singers" />}
            />
          </View>
          <View style={[styles.page, { width: windowWidth }]}>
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
          </View>
        </Animated.View>
      </Animated.View>
    </SafeAreaView>
  );
}

function EmptyState({ query, type = "hymns" }: { query: string, type?: "hymns" | "singers" }) {
  const isSingers = type === "singers";
  return (
    <View style={styles.empty}>
      <Ionicons
        name={isSingers ? "people-outline" : "musical-notes-outline"}
        size={48}
        color={Colors.textMuted}
      />
      <Text style={styles.emptyText}>
        {query 
          ? `No ${isSingers ? 'singers' : 'hymns'} matching "${query}"` 
          : `No ${isSingers ? 'singers' : 'hymns'} match your filters`}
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
  tabText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    paddingBottom: Spacing.xs,
  },
  contentArea: {
    flex: 1,
    overflow: 'hidden',
  },
  pagesRow: {
    flexDirection: 'row',
  },
  page: {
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
