import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/colors';

export default function Header({ title, subtitle }) {
  return (
    <SafeAreaView edges={['top']} style={styles.wrap}>
      <View style={styles.inner}>
        <Text style={styles.brand}>INFINI</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.navy },
  inner: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  brand: {
    color: colors.green,
    fontWeight: '800',
    letterSpacing: 4,
    fontSize: 12,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: '#c8d3da',
    fontSize: 14,
    marginTop: spacing.xs,
  },
});
