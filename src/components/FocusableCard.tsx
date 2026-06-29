import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type NativeSyntheticEvent,
  type TargetedEvent,
} from 'react-native';
import {colors, layout} from '../theme/tokens';
import {PosterImage} from './PosterImage';
import {usePoster} from '../hooks/usePoster';
import type {DirectoryEntry, MediaKind} from '../types';
import {formatBytes, getMediaKind} from '../utils/mediaTypes';

type Props = {
  entry: DirectoryEntry;
  focused: boolean;
  onPress: () => void;
  onFocus: () => void;
  onLongPress?: () => void;
  loadPoster?: boolean;
  hasTVPreferredFocus?: boolean;
};

const ICONS: Record<MediaKind, {icon: string; color: string}> = {
  folder: {icon: '▤', color: colors.blue},
  video: {icon: '▶', color: colors.amber},
  audio: {icon: '♪', color: colors.green},
  image: {icon: '⬚', color: colors.textMuted},
  unknown: {icon: '?', color: colors.textMuted},
};

export function FocusableCard({
  entry,
  focused,
  onPress,
  onFocus,
  onLongPress,
  loadPoster = false,
  hasTVPreferredFocus,
}: Props) {
  const kind = getMediaKind(entry.name, entry.isDir);
  const icon = ICONS[kind];
  const {data: posterUrl, isLoading: posterLoading} = usePoster(
    entry.href,
    loadPoster && entry.isDir,
  );

  return (
    <Pressable
      onPress={onPress}
      onFocus={(event: NativeSyntheticEvent<TargetedEvent>) => {
        onFocus();
        event.stopPropagation();
      }}
      onLongPress={onLongPress}
      hasTVPreferredFocus={hasTVPreferredFocus}
      style={[styles.card, focused && styles.cardFocused]}>
      {focused && <View style={styles.focusArrow} />}
      {entry.isDir && loadPoster ? (
        <PosterImage
          uri={posterUrl}
          loading={posterLoading}
          fallbackIcon={icon.icon}
          fallbackColor={icon.color}
        />
      ) : kind === 'image' ? (
        <View style={styles.thumbnail}>
          <Image source={{uri: entry.href}} style={styles.thumbnailImg} resizeMode="cover" />
        </View>
      ) : (
        <View style={[styles.iconWrap, {backgroundColor: `${icon.color}22`}]}>
          <Text style={[styles.icon, {color: icon.color}]}>{icon.icon}</Text>
        </View>
      )}
      <Text style={[styles.name, focused && styles.nameFocused]} numberOfLines={2}>
        {entry.name}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        {entry.isDir
          ? 'Folder'
          : formatBytes(entry.size) || entry.modified || ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 5,
    padding: 8,
    minHeight: layout.cardMinHeight,
    gap: 4,
  },
  cardFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
    shadowColor: colors.amber,
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  focusArrow: {
    position: 'absolute',
    top: -6,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.amber,
  },
  thumbnail: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  thumbnailImg: {
    width: '100%',
    height: '100%',
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  icon: {
    fontSize: 16,
  },
  name: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '500',
  },
  nameFocused: {
    color: colors.amber,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: 'monospace',
  },
});
