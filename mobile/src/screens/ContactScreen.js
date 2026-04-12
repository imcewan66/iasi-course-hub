import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import Header from '../components/Header';
import OfflineBanner from '../components/OfflineBanner';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, spacing } from '../theme/colors';
import { config } from '../config';

export default function ContactScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Alert.alert('Missing info', 'Please fill in your name, email and message.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    setSending(true);
    const subject = encodeURIComponent(`Enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    const mailto = `mailto:${config.contactEmail}?subject=${subject}&body=${body}`;
    try {
      const ok = await Linking.canOpenURL(mailto);
      if (!ok) throw new Error('No email app available');
      await Linking.openURL(mailto);
      setMessage('');
    } catch (e) {
      Alert.alert('Could not open mail', `Please email us directly at ${config.contactEmail}`);
    } finally {
      setSending(false);
    }
  };

  const call = () => Linking.openURL(`tel:${config.contactPhone}`);
  const mail = () => Linking.openURL(`mailto:${config.contactEmail}`);
  const openSite = () => WebBrowser.openBrowserAsync(config.siteUrl);

  return (
    <View style={styles.flex}>
      <Header title="Contact Us" subtitle="We usually reply within one business day." />
      <OfflineBanner />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.quickRow}>
            <Pressable onPress={call} style={styles.quickBtn}>
              <Text style={styles.quickIcon}>📞</Text>
              <Text style={styles.quickLabel}>Call</Text>
            </Pressable>
            <Pressable onPress={mail} style={styles.quickBtn}>
              <Text style={styles.quickIcon}>✉️</Text>
              <Text style={styles.quickLabel}>Email</Text>
            </Pressable>
            <Pressable onPress={openSite} style={styles.quickBtn}>
              <Text style={styles.quickIcon}>🌐</Text>
              <Text style={styles.quickLabel}>Website</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>Send us a message</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your full name"
            placeholderTextColor="#9aa6ae"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#9aa6ae"
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Message</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={message}
            onChangeText={setMessage}
            placeholder="How can we help?"
            placeholderTextColor="#9aa6ae"
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          <PrimaryButton
            title="Send message"
            onPress={send}
            loading={sending}
            style={{ marginTop: spacing.md }}
          />

          <View style={styles.info}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue} onPress={mail}>{config.contactEmail}</Text>
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue} onPress={call}>{config.contactPhone}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.offWhite },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  quickBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickIcon: { fontSize: 22, marginBottom: 4 },
  quickLabel: { color: colors.navy, fontWeight: '700' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.navy,
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: spacing.md,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  multiline: { minHeight: 120, paddingTop: 12 },
  info: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoLabel: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.sm },
  infoValue: { color: colors.teal, fontWeight: '700', fontSize: 15 },
});
