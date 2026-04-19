import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBegenaStore } from '../../src/store/begenaStore';
import { Colors, KignetLabels, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { HymnCard, KignetBadge } from '../../src/components/ui';

export default function FavoritesScreen() {
  const router = useRouter();
  const getFavoriteHymns = useBegenaStore(state => state.getFavoriteHymns);
  const toggleFavorite = useBegenaStore(state => state.toggleFavorite);
  const favoritesIds = useBegenaStore(state => state.favorites); // Hard bind visual recalculations
  const favorites = getFavoriteHymns();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ተወዳጆቹ</Text>
        <Text style={styles.headerSub}>Your Saved Hymns</Text>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="star-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No custom favorites yet</Text>
          <Text style={styles.emptyDesc}>
            Tap the ☆ on any hymn to save it here for quick access.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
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
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.sm,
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
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  emptyIcon: {
    fontSize: 64,
    color: Colors.gold,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  emptyDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
    lineHeight: 22,
  },
});
