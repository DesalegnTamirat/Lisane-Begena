import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Colors,
  KignetLabels,
  Spacing,
  Radius,
  FontSize,
} from '../../src/constants/theme';

const KIGNET_DESCRIPTIONS: Record<
  string,
  { character: string; description: string }
> = {
  selamta: {
    character: 'Greeting & Praise',
    description:
      'ሰላምታ is the most common and joyful mode, used for hymns of greeting, praise, and' +
      ' celebration. Its melody is bright and uplifting, often used to welcome holy seasons.',
  },
  wanen: {
    character: 'Deep Lamentation',
    description:
      'ዋኔን is the mode of deep mourning and contemplation of mortality. Its melodies are slow' +
      ' and sorrowful, reflecting on the transience of earthly life and longing for divine mercy.',
  },
  sile_chernetih: {
    character: 'Gratitude & Worship',
    description:
      'ስለ ቸርነትህ means "Of Your Goodness." This mode expresses profound gratitude and worship,' +
      " acknowledging God's mercy and grace in a heartfelt, devotional manner.",
  },
  ambassel: {
    character: 'Ancient Pentatonic',
    description:
      "አምባሰል is one of the ancient Ethiopian pentatonic modes rooted in Saint Yared's" +
      ' ecclesiastical music tradition. It carries a dignified, majestic character.',
  },
  neus_wanen: {
    character: 'Minor Lamentation',
    description:
      'ንዑስ ዋኔን (Minor Wanen) is a lighter variant of the Wanen mode. It shares the' +
      ' reflective, contemplative quality but is less intense in its expression of grief.',
  },
  neus_bati: {
    character: 'Rare Variant',
    description:
      'ንዑስ ባቲ is a rare and specialized mode used in select Begena compositions. It' +
      ' represents a unique melodic color in the rich palette of Ethiopian sacred music.',
  },
};

export default function KignetGuideScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Ionicons
            name="musical-notes"
            size={48}
            color={Colors.gold}
            style={{ opacity: 0.8, marginBottom: Spacing.sm }}
          />
          <Text style={styles.headerTitle}>ቅኝት</Text>
          <Text style={styles.headerSub}>Kignet — Musical Modes Guide</Text>
          <Text style={styles.headerDesc}>
            The six sacred modes of Begena, each carrying a distinct spiritual
            character and emotional landscape rooted in Ethiopian Orthodox
            tradition.
          </Text>
        </View>

        <View style={styles.history}>
          <Text style={styles.historyTitle}>What is Begena?</Text>
          <Text style={styles.historyText}>
            The Begena (በገና) is a large ten-stringed lyre regarded as the
            instrument of King David. Known as the "instrument of heaven," it
            holds a uniquely sacred place in Ethiopian Orthodox Christianity.
            Its deep, resonant tones are traditionally used for meditation,
            prayer, and spiritual contemplation — especially during fasting
            seasons such as Hudade (ሑዳዴ) and Tsome Daguaa (ጾመ ድጓ).
          </Text>
          <Text style={styles.historyText}>
            The modern revival of Begena music is largely attributed to the
            great master
            <Text style={styles.highlight}> አለቃ ተሰማ ወልደ አማኑኤል</Text> (known as
            አባ በገና — "Father of Begena"), who taught and preserved this sacred
            art through the
            <Text style={styles.highlight}> ልሳነ-በገና</Text> school in Addis
            Ababa.
          </Text>
        </View>

        <View style={styles.modesSection}>
          <Text style={styles.modesSectionTitle}>The Six Modes</Text>
          {Object.entries(KignetLabels).map(
            ([key, { amharic, label, color }]) => {
              const desc = KIGNET_DESCRIPTIONS[key];
              return (
                <View
                  key={key}
                  style={[styles.modeCard, { borderLeftColor: color }]}
                >
                  <View style={styles.modeHeader}>
                    <View
                      style={[styles.modeDot, { backgroundColor: color }]}
                    />
                    <View>
                      <Text style={[styles.modeAmharic, { color }]}>
                        {amharic}
                      </Text>
                      <Text style={styles.modeLabel}>{label}</Text>
                    </View>
                  </View>
                  {desc && (
                    <>
                      <View
                        style={[
                          styles.modeCharBadge,
                          {
                            backgroundColor: color + '22',
                            borderColor: color + '44',
                          },
                        ]}
                      >
                        <Text style={[styles.modeChar, { color }]}>
                          {desc.character}
                        </Text>
                      </View>
                      <Text style={styles.modeDesc}>{desc.description}</Text>
                    </>
                  )}
                </View>
              );
            },
          )}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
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
  },
  headerDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 20,
    marginTop: Spacing.xs,
  },
  history: {
    margin: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  historyTitle: {
    color: Colors.gold,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  historyText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 22,
  },
  highlight: {
    color: Colors.amber,
    fontWeight: '600',
  },
  modesSection: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  modesSectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  modeCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 4,
    gap: Spacing.md,
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  modeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  modeAmharic: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  modeLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  modeCharBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  modeChar: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  modeDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 22,
  },
});
