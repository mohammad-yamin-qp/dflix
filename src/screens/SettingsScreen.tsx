import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {testConnection} from '../api/mediaClient';
import {DhakaFlixLogo} from '../components/DhakaFlixLogo';
import {useSettingsStore} from '../store/settingsStore';
import {colors} from '../theme/tokens';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

type NavSection = 'Server' | 'Playback' | 'Display' | 'About';
const NAV_ITEMS: NavSection[] = ['Server', 'Playback', 'Display', 'About'];

export function SettingsScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const portalHost = useSettingsStore(state => state.portalHost);
  const testUrl = useSettingsStore(state => state.testUrl);
  const setPortalHost = useSettingsStore(state => state.setPortalHost);
  const setTestUrl = useSettingsStore(state => state.setTestUrl);
  const [testing, setTesting] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const [ok, setOk] = React.useState(false);
  const [activeNav, setActiveNav] = React.useState<NavSection>('Server');
  const portalRef = React.useRef<TextInput>(null);
  const testUrlRef = React.useRef<TextInput>(null);

  const runTest = async () => {
    setTesting(true);
    setResult(null);
    const response = await testConnection(testUrl);
    setOk(response.ok);
    setResult(
      response.ok
        ? `${response.message} · ${response.latencyMs}ms`
        : response.message,
    );
    setTesting(false);
  };

  const browseManually = () => {
    const url = portalHost.startsWith('http')
      ? portalHost
      : `http://${portalHost}/`;
    navigation.navigate('Browse', {url, title: portalHost});
  };

  return (
    <View
      style={[
        styles.screen,
        !Platform.isTV && styles.screenPhone,
        !Platform.isTV && {paddingTop: insets.top},
      ]}>
      <View style={[styles.sidebar, !Platform.isTV && styles.sidebarPhone]}>
        <DhakaFlixLogo size="xs" />
        {NAV_ITEMS.map((item, index) => (
          <Pressable
            key={item}
            hasTVPreferredFocus={index === 0}
            style={({focused}) => [
              styles.navItem,
              activeNav === item && styles.navActive,
              focused && styles.navFocused,
            ]}
            onPress={() => setActiveNav(item)}>
            <Text
              style={[
                styles.navItemText,
                activeNav === item && styles.navActiveText,
              ]}>
              {item}
            </Text>
          </Pressable>
        ))}

        <Pressable
          style={({focused}) => [styles.backLink, focused && styles.backLinkFocused]}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backLinkText}>◀ Back</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {activeNav === 'Server' && (
          <>
            <Text style={styles.title}>Media Server</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Portal Host</Text>
              <Pressable
                style={({focused}) => [styles.inputWrap, focused && styles.inputWrapFocused]}
                onPress={() => portalRef.current?.focus()}>
                <TextInput
                  ref={portalRef}
                  value={portalHost}
                  onChangeText={setPortalHost}
                  style={styles.input}
                  placeholder="172.16.50.4"
                  placeholderTextColor={colors.textDim}
                  focusable={false}
                />
              </Pressable>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Test URL</Text>
              <Pressable
                style={({focused}) => [styles.inputWrap, focused && styles.inputWrapFocused]}
                onPress={() => testUrlRef.current?.focus()}>
                <TextInput
                  ref={testUrlRef}
                  value={testUrl}
                  onChangeText={setTestUrl}
                  style={styles.input}
                  autoCapitalize="none"
                  placeholderTextColor={colors.textDim}
                  focusable={false}
                />
              </Pressable>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Protocol</Text>
              <Text style={[styles.input, styles.inputReadOnly]}>HTTP</Text>
            </View>

            <View style={styles.row}>
              <Pressable
                style={({focused}) => [
                  styles.button,
                  focused && styles.buttonFocused,
                ]}
                onPress={runTest}
                disabled={testing}>
                {testing ? (
                  <ActivityIndicator color={colors.bg} />
                ) : (
                  <Text style={styles.buttonText}>Test Connection</Text>
                )}
              </Pressable>

              <Pressable
                style={({focused}) => [
                  styles.button,
                  styles.buttonSecondary,
                  focused && styles.buttonSecondaryFocused,
                ]}
                onPress={browseManually}>
                <Text style={styles.buttonSecondaryText}>Browse Manually</Text>
              </Pressable>
            </View>

            {result && (
              <Text style={[styles.result, ok ? styles.resultOk : styles.resultError]}>
                {ok ? '● ' : '✕ '}
                {result}
              </Text>
            )}
          </>
        )}

        {activeNav === 'Playback' && (
          <>
            <Text style={styles.title}>Playback</Text>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderIcon}>▶</Text>
              <Text style={styles.placeholderText}>Playback settings coming soon</Text>
              <Text style={styles.placeholderHint}>
                Video player configuration, subtitles, and audio track selection will appear here.
              </Text>
            </View>
          </>
        )}

        {activeNav === 'Display' && (
          <>
            <Text style={styles.title}>Display</Text>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderIcon}>⬚</Text>
              <Text style={styles.placeholderText}>Display settings coming soon</Text>
              <Text style={styles.placeholderHint}>
                Grid density, poster size, and theme options will appear here.
              </Text>
            </View>
          </>
        )}

        {activeNav === 'About' && (
          <>
            <Text style={styles.title}>About</Text>
            <View style={styles.aboutRow}>
              <Text style={styles.label}>App</Text>
              <Text style={styles.aboutValue}>DhakaFlix</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.label}>Version</Text>
              <Text style={styles.aboutValue}>0.1.0</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.label}>Runtime</Text>
              <Text style={styles.aboutValue}>React Native TV (Android TV)</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.label}>Media protocol</Text>
              <Text style={styles.aboutValue}>h5ai HTTP listing</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.label}>JS engine</Text>
              <Text style={styles.aboutValue}>Hermes</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.screenBg,
  },
  screenPhone: {
    flexDirection: 'column',
  },
  sidebar: {
    width: '28%',
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    padding: 16,
    gap: 4,
  },
  sidebarPhone: {
    width: '100%',
    borderRightWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingVertical: 10,
  },
  navItem: {
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  navActive: {
    backgroundColor: colors.amberGlow,
    borderColor: colors.amberDim,
  },
  navFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  navItemText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  navActiveText: {
    color: colors.amber,
  },
  backLink: {
    marginTop: 'auto',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  backLinkFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  backLinkText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: 24,
    gap: 14,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 8,
    marginBottom: 4,
  },
  field: {
    gap: 4,
  },
  label: {
    color: colors.textDim,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  inputWrap: {
    backgroundColor: colors.surface2,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
  },
  inputWrapFocused: {
    borderColor: colors.amber,
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontFamily: 'monospace',
    fontSize: 12,
  },
  inputReadOnly: {
    backgroundColor: colors.surface2,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.textMuted,
    fontFamily: 'monospace',
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  button: {
    backgroundColor: colors.amber,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
    minWidth: 160,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  buttonFocused: {
    borderColor: colors.text,
    backgroundColor: colors.amberDim,
  },
  buttonText: {
    color: colors.bg,
    fontWeight: '700',
    fontFamily: 'monospace',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  buttonSecondary: {
    backgroundColor: colors.surface2,
    borderColor: colors.border,
  },
  buttonSecondaryFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  buttonSecondaryText: {
    color: colors.text,
    fontWeight: '600',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  result: {
    marginTop: 4,
    fontFamily: 'monospace',
    fontSize: 12,
  },
  resultOk: {
    color: colors.green,
  },
  resultError: {
    color: colors.red,
  },
  placeholderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    borderStyle: 'dashed',
  },
  placeholderIcon: {
    fontSize: 36,
    color: colors.textDim,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  placeholderHint: {
    color: colors.textDim,
    fontSize: 11,
    textAlign: 'center',
    maxWidth: 360,
    lineHeight: 18,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  aboutValue: {
    color: colors.text,
    fontSize: 12,
    fontFamily: 'monospace',
  },
});
