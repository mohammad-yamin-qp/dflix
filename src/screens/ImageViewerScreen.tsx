import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useTVEventHandler,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {colors} from '../theme/tokens';
import {decodeEntryName} from '../utils/mediaTypes';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ImageViewer'>;

export function ImageViewerScreen({route, navigation}: Props) {
  const {urls, index: initialIndex, title} = route.params;
  const [index, setIndex] = React.useState(initialIndex);
  const [showInfo, setShowInfo] = React.useState(true);
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const bumpInfo = React.useCallback(() => {
    setShowInfo(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowInfo(false), 3500);
  }, []);

  React.useEffect(() => {
    bumpInfo();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [bumpInfo]);

  useTVEventHandler(evt => {
    const type = evt.eventType;
    if (type === 'left') {
      setIndex(i => {
        const next = Math.max(0, i - 1);
        if (next !== i) bumpInfo();
        return next;
      });
    } else if (type === 'right') {
      setIndex(i => {
        const next = Math.min(urls.length - 1, i + 1);
        if (next !== i) bumpInfo();
        return next;
      });
    } else if (type === 'select') {
      setShowInfo(v => !v);
    } else if (type === 'up' || type === 'down') {
      bumpInfo();
    }
  });

  const filename = decodeEntryName(urls[index].split('/').pop() ?? '');
  const hasPrev = index > 0;
  const hasNext = index < urls.length - 1;

  return (
    <View style={styles.screen}>
      {/* Focus anchor so useTVEventHandler fires */}
      <Pressable hasTVPreferredFocus style={styles.focusAnchor} />

      <Image
        key={urls[index]}
        source={{uri: urls[index]}}
        style={styles.image}
        resizeMode="contain"
      />

      {showInfo && (
        <>
          <View style={styles.top}>
            <Pressable
              style={({focused}) => [styles.backBtn, focused && styles.backBtnFocused]}
              onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>◀ Back</Text>
            </Pressable>
            <View style={styles.titleWrap}>
              <Text style={styles.title} numberOfLines={1}>{title}</Text>
              <Text style={styles.filename} numberOfLines={1}>{filename}</Text>
            </View>
            <Text style={styles.counter}>{index + 1} / {urls.length}</Text>
          </View>

          <View style={styles.bottom}>
            <View style={styles.navHints}>
              <Text style={[styles.navArrow, !hasPrev && styles.navArrowDisabled]}>◀</Text>
              <Text style={styles.navLabel}>
                {hasPrev && hasNext
                  ? 'Navigate images with left / right'
                  : hasPrev
                  ? 'First image'
                  : hasNext
                  ? 'Last image'
                  : 'Only image'}
              </Text>
              <Text style={[styles.navArrow, !hasNext && styles.navArrowDisabled]}>▶</Text>
            </View>
          </View>
        </>
      )}

      {/* Edge tap zones for left/right (touch fallback) */}
      <Pressable
        style={[styles.edgeZone, styles.edgeLeft]}
        onPress={() => setIndex(i => Math.max(0, i - 1))}
      />
      <Pressable
        style={[styles.edgeZone, styles.edgeRight]}
        onPress={() => setIndex(i => Math.min(urls.length - 1, i + 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000',
  },
  focusAnchor: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    zIndex: 1,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  backBtn: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  backBtnFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  backText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  filename: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '600',
  },
  counter: {
    color: colors.amber,
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  navHints: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  navArrow: {
    color: colors.amber,
    fontSize: 20,
  },
  navArrowDisabled: {
    color: 'rgba(255,255,255,0.15)',
  },
  navLabel: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  edgeZone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '20%',
    zIndex: 2,
  },
  edgeLeft: {left: 0},
  edgeRight: {right: 0},
});
