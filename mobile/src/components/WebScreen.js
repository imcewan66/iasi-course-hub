import React, { useRef, useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import OfflineBanner from './OfflineBanner';
import { colors, spacing } from '../theme/colors';

export default function WebScreen({ url, title, initialPath }) {
  const webRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [canGoBack, setCanGoBack] = useState(false);

  // Deep links can pass an initialPath to override the base url on mount.
  const targetUrl = initialPath ? url.replace(/\/$/, '') + initialPath : url;

  useEffect(() => {
    if (initialPath && webRef.current) {
      webRef.current.injectJavaScript(`window.location.href = ${JSON.stringify(targetUrl)}; true;`);
    }
  }, [initialPath]);

  return (
    <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
      <OfflineBanner />
      <View style={styles.topBar}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.navBtns}>
          <Pressable
            onPress={() => webRef.current && webRef.current.goBack()}
            disabled={!canGoBack}
            style={[styles.navBtn, !canGoBack && styles.navBtnDisabled]}
          >
            <Text style={styles.navBtnText}>‹ Back</Text>
          </Pressable>
          <Pressable
            onPress={() => webRef.current && webRef.current.reload()}
            style={styles.navBtn}
          >
            <Text style={styles.navBtnText}>↻</Text>
          </Pressable>
        </View>
      </View>

      {error ? (
        <View style={styles.errorWrap}>
          <Text style={styles.errorTitle}>Can't connect</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => { setError(null); webRef.current && webRef.current.reload(); }} style={styles.retry}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          ref={webRef}
          source={{ uri: targetUrl }}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={(e) => setError(e.nativeEvent.description || 'Network error')}
          onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          javaScriptEnabled
          domStorageEnabled
          pullToRefreshEnabled
          allowsBackForwardNavigationGestures
          startInLoadingState={false}
          style={styles.flex}
        />
      )}

      {loading && !error ? (
        <View style={styles.loading} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.green} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.white },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.navy,
  },
  title: { color: colors.white, fontWeight: '700', fontSize: 16 },
  navBtns: { flexDirection: 'row' },
  navBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    marginLeft: spacing.xs,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  navBtnDisabled: { opacity: 0.4 },
  navBtnText: { color: colors.white, fontWeight: '600' },
  loading: {
    position: 'absolute',
    top: 60, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  errorWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg,
  },
  errorTitle: { fontSize: 20, fontWeight: '800', color: colors.navy, marginBottom: spacing.sm },
  errorText: { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg },
  retry: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    backgroundColor: colors.green, borderRadius: 999,
  },
  retryText: { color: colors.white, fontWeight: '700' },
});
