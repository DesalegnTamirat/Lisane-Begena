import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBegenaStore } from '../../src/store/begenaStore';
import {
  Colors,
  KignetLabels,
  Spacing,
  Radius,
  FontSize,
} from '../../src/constants/theme';
import { HymnCard, FilterChip, KignetBadge } from '../../src/components/ui';
import { Hymn } from '../../src/types';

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
            placeholder="ፍለጋ… search hymns"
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
        {hasFilters ? (
          <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        ) : null}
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
              LayoutAnimation.configureNext(
                LayoutAnimation.Presets.easeInEaseOut,
              );
              setFilterKignet(filterKignet === key ? null : key);
            }}
          />
        ))}
      </ScrollView>

      {/* Tab switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'hymns' && styles.tabActive]}
          onPress={() => setActiveTab('hymns')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'hymns' && styles.tabTextActive,
            ]}
          >
            መዝሙሮች ({filtered.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'singers' && styles.tabActive]}
          onPress={() => setActiveTab('singers')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'singers' && styles.tabTextActive,
            ]}
          >
            ዘማሪዎች ({singers.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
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
            <TouchableOpacity
              style={styles.singerRow}
              onPress={() => router.push(`/singer/${item.id}`)}
              activeOpacity={0.75}
            >
              <View style={styles.singerAvatar}>
                <Text style={styles.singerAvatarText}>
                  {item.name.charAt(0)}
                </Text>
              </View>
              <View style={styles.singerInfo}>
                <Text style={styles.singerTitle}>{item.title}</Text>
                <Text style={styles.singerName}>{item.name}</Text>
                {item.nickname && (
                  <Text style={styles.singerNick}>({item.nickname})</Text>
                )}
              </View>
              <View style={styles.singerCount}>
                <Text style={styles.singerCountNum}>{item.hymns.length}</Text>
                <Text style={styles.singerCountLabel}>hymns</Text>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons
        name="musical-notes-outline"
        size={48}
        color={Colors.textMuted}
      />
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
    minHeight: 48,
    marginBottom: Spacing.sm,
  },
  chipsContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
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
