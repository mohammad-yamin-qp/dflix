import React from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {BreadcrumbBar} from '../components/BreadcrumbBar';
import {DhakaFlixLogo} from '../components/DhakaFlixLogo';
import {FileGrid} from '../components/FileGrid';
import {useDirectory} from '../hooks/useDirectory';
import {colors} from '../theme/tokens';
import type {DirectoryEntry, RootStackParamList} from '../types';
import {getMediaKind, getUrlHost, parentDirectoryUrl, pathSegments} from '../utils/mediaTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'Browse'>;

export function BrowseScreen({route, navigation}: Props) {
  const {url} = route.params;
  const insets = useSafeAreaInsets();
  const {data, isLoading, isError, error, refetch} = useDirectory(url);

  useFocusEffect(
    React.useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        const parent = parentDirectoryUrl(url);
        if (parent) {
          navigation.replace('Browse', {url: parent});
          return true;
        }
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('Catalog');
        }
        return true;
      });
      return () => sub.remove();
    }, [navigation, url]),
  );

  const folders = data?.filter(entry => entry.isDir) ?? [];
  const files = data?.filter(entry => !entry.isDir) ?? [];
  const crumbs = pathSegments(url);
  const host = getUrlHost(url);
  const loadPosters = folders.length > 0 && files.length === 0;

  const imageFiles = files.filter(f => getMediaKind(f.name, false) === 'image');

  const openEntry = (entry: DirectoryEntry) => {
    const kind = getMediaKind(entry.name, entry.isDir);
    if (entry.isDir) {
      navigation.replace('Browse', {url: entry.href, title: entry.name});
      return;
    }
    if (kind === 'video') {
      const poster = imageFiles[0]?.href ?? null;
      navigation.navigate('Player', {
        url: entry.href,
        title: entry.name,
        size: entry.size,
        posterUrl: poster,
      });
      return;
    }
    if (kind === 'image') {
      const urls = imageFiles.map(f => f.href);
      const index = urls.indexOf(entry.href);
      navigation.navigate('ImageViewer', {
        urls,
        index: index >= 0 ? index : 0,
        title: crumbs.at(-1)?.label ?? entry.name,
      });
    }
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.topbar,
          !Platform.isTV && {paddingTop: 10 + insets.top},
        ]}>
        <DhakaFlixLogo size="xs" />
        <BreadcrumbBar
          crumbs={crumbs}
          onNavigate={crumbUrl => navigation.replace('Browse', {url: crumbUrl})}
        />
        <View style={styles.actions}>
          <Pressable style={styles.iconBtn} onPress={() => navigation.navigate('Catalog')}>
            <Text style={styles.iconBtnText}>⌂</Text>
          </Pressable>
          <Pressable style={styles.iconBtn} onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.iconBtnText}>⚙</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {isLoading && (
          <View style={styles.center}>
            <ActivityIndicator color={colors.amber} size="large" />
          </View>
        )}
        {isError && (
          <View style={styles.center}>
            <Text style={styles.error}>
              {error instanceof Error ? error.message : 'Failed to load directory'}
            </Text>
            <Pressable style={styles.retryBtn} onPress={() => refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}
        {!isLoading && !isError && data && (
          <FileGrid
            folders={folders}
            files={files}
            onOpen={openEntry}
            loadPosters={loadPosters}
          />
        )}
      </ScrollView>

      <View
        style={[
          styles.statusbar,
          !Platform.isTV && {paddingBottom: 8 + insets.bottom},
        ]}>
        <Text style={styles.statusText}>
          <Text style={styles.statusDot}>● </Text>
          Connected · {host}
        </Text>
        <Text style={styles.statusText}>· {crumbs.at(-1)?.label}</Text>
        <Text style={styles.statusText}>· {data?.length ?? 0} items</Text>
        <Text style={[styles.statusText, styles.statusHint]}>
          ▲▼◀▶ Navigate · Select to open
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: 'rgba(8,13,22,0.95)',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  content: {
    padding: 16,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  error: {
    color: colors.red,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: colors.amber,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  retryText: {
    color: colors.bg,
    fontWeight: '700',
  },
  statusbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: 'rgba(6,10,18,0.9)',
  },
  statusText: {
    color: colors.textDim,
    fontSize: 10,
    fontFamily: 'monospace',
  },
  statusDot: {
    color: colors.green,
  },
  statusHint: {
    marginLeft: 'auto',
  },
});
