import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import Header from '../components/Header';
import OfflineBanner from '../components/OfflineBanner';
import { colors, radius, spacing } from '../theme/colors';

const tiles = [
  {
    key: 'Members',
    title: 'Members Area',
    desc: 'Sign in to access member-only content, progress and resources.',
    icon: '👤',
  },
  {
    key: 'Book',
    title: 'Book a Session',
    desc: 'Browse availability and reserve your next lesson.',
    icon: '🎿',
  },
  {
    key: 'Contact',
    title: 'Contact Us',
    desc: 'Call, email, or send us a message — we’ll get back to you.',
    icon: '✉️',
  },
];

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.flex}>
      <Header title="Welcome" subtitle="Your ski journey, in your pocket." />
      <OfflineBanner />
      <ScrollView contentContainerStyle={styles.content}>
        {tiles.map((t) => (
          <Pressable
            key={t.key}
            onPress={() => navigation.navigate(t.key)}
            style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
          >
            <Text style={styles.icon}>{t.icon}</Text>
            <View style={styles.tileText}>
              <Text style={styles.tileTitle}>{t.title}</Text>
              <Text style={styles.tileDesc}>{t.desc}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.offWhite },
  content: { padding: spacing.lg },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tilePressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  icon: { fontSize: 32, marginRight: spacing.md },
  tileText: { flex: 1 },
  tileTitle: { fontSize: 17, fontWeight: '800', color: colors.navy, marginBottom: 2 },
  tileDesc: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  chevron: { fontSize: 26, color: colors.teal, marginLeft: spacing.sm },
});
