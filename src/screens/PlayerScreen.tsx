import React from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useTVEventHandler,
} from 'react-native';
import Video, {
  type OnLoadData,
  type OnProgressData,
  type OnSeekData,
  type VideoRef,
} from 'react-native-video';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {usePlaybackStore} from '../store/playbackStore';
import {colors} from '../theme/tokens';
import type {RootStackParamList} from '../types';
import {formatBytes} from '../utils/mediaTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

function SeekBar({
  progress,
  duration,
  enabled,
  onSeek,
}: {
  progress: number;
  duration: number;
  enabled: boolean;
  onSeek: (seconds: number) => void;
}) {
  const barWidthRef = React.useRef(0);

  const handlePress = (locationX: number) => {
    if (!enabled || duration <= 0 || barWidthRef.current <= 0) {
      return;
    }
    const ratio = Math.max(0, Math.min(1, locationX / barWidthRef.current));
    onSeek(ratio * duration);
  };

  return (
    <Pressable
      style={styles.seekBarHit}
      disabled={!enabled}
      hitSlop={{top: 12, bottom: 12}}
      onPress={e => handlePress(e.nativeEvent.locationX)}
      onLayout={e => {
        barWidthRef.current = e.nativeEvent.layout.width;
      }}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, {width: `${progress * 100}%`}]} />
      </View>
    </Pressable>
  );
}

export function PlayerScreen({route, navigation}: Props) {
  const {url, title, posterUrl, size} = route.params;
  const insets = useSafeAreaInsets();
  const savedPosition = usePlaybackStore(state => state.getPosition(url));
  const setPosition = usePlaybackStore(state => state.setPosition);
  const [paused, setPaused] = React.useState(false);
  const [showOverlay, setShowOverlay] = React.useState(true);
  const [duration, setDuration] = React.useState(0);
  const [position, setCurrentPosition] = React.useState(savedPosition);
  const [started, setStarted] = React.useState(false);
  const [seekHint, setSeekHint] = React.useState<string | null>(null);
  const [isLandscape, setIsLandscape] = React.useState(false);
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = React.useRef<VideoRef>(null);
  const isSeekingRef = React.useRef(false);

  const pausedRef = React.useRef(paused);
  const positionRef = React.useRef(position);
  const durationRef = React.useRef(duration);
  const startedRef = React.useRef(started);
  pausedRef.current = paused;
  positionRef.current = position;
  durationRef.current = duration;
  startedRef.current = started;

  const bumpOverlay = React.useCallback(() => {
    setShowOverlay(true);
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }
    hideTimer.current = setTimeout(() => setShowOverlay(false), 4000);
  }, []);

  React.useEffect(() => {
    bumpOverlay();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
  }, [bumpOverlay]);

  React.useEffect(() => {
    if (Platform.isTV) {
      return;
    }
    navigation.setOptions({
      orientation: isLandscape ? 'landscape' : 'portrait',
    });
  }, [isLandscape, navigation]);

  React.useEffect(() => {
    if (Platform.isTV) {
      return;
    }
    return () => {
      navigation.setOptions({orientation: 'default'});
    };
  }, [navigation]);

  const toggleLandscape = () => {
    setIsLandscape(v => !v);
    bumpOverlay();
  };

  const showHint = (text: string) => {
    setSeekHint(text);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setSeekHint(null), 1200);
  };

  const seekTo = React.useCallback(
    (seconds: number) => {
      if (!startedRef.current || durationRef.current <= 0) {
        return;
      }
      const next = Math.max(0, Math.min(durationRef.current, seconds));
      isSeekingRef.current = true;
      positionRef.current = next;
      setCurrentPosition(next);
      videoRef.current?.seek(next);
      bumpOverlay();
    },
    [bumpOverlay],
  );

  const seekBy = React.useCallback(
    async (delta: number) => {
      if (!startedRef.current || durationRef.current <= 0) {
        return;
      }
      const current =
        (await videoRef.current?.getCurrentPosition()) ?? positionRef.current;
      seekTo(current + delta);
      showHint(delta > 0 ? `+${delta}s` : `${delta}s`);
    },
    [seekTo],
  );

  useTVEventHandler(evt => {
    const type = evt.eventType;
    if (type === 'select' || type === 'playPause') {
      setPaused(v => !v);
      bumpOverlay();
    } else if (type === 'right') {
      seekBy(10);
    } else if (type === 'left') {
      seekBy(-10);
    } else if (type === 'longRight') {
      seekBy(30);
    } else if (type === 'longLeft') {
      seekBy(-30);
    } else if (type === 'up' || type === 'down') {
      bumpOverlay();
    }
  });

  const onLoad = (data: OnLoadData) => {
    durationRef.current = data.duration;
    setDuration(data.duration);
    setStarted(true);
    startedRef.current = true;
    if (savedPosition > 0 && savedPosition < data.duration - 5) {
      positionRef.current = savedPosition;
      setCurrentPosition(savedPosition);
      isSeekingRef.current = true;
      videoRef.current?.seek(savedPosition);
    }
  };

  const onProgress = (data: OnProgressData) => {
    if (isSeekingRef.current) {
      return;
    }
    positionRef.current = data.currentTime;
    setCurrentPosition(data.currentTime);
    setPosition(url, data.currentTime);
  };

  const onSeek = (_data: OnSeekData) => {
    isSeekingRef.current = false;
  };

  const progress = duration > 0 ? position / duration : 0;
  const seekEnabled = started && duration > 0;

  return (
    <View style={styles.screen}>
      {!started && posterUrl ? (
        <Image source={{uri: posterUrl}} style={styles.backdrop} blurRadius={2} />
      ) : null}

      <Video
        ref={videoRef}
        source={{uri: url}}
        style={styles.video}
        resizeMode="contain"
        paused={paused}
        controls={false}
        progressUpdateInterval={250}
        onLoad={onLoad}
        onProgress={onProgress}
        onSeek={onSeek}
        onError={() => navigation.goBack()}
      />

      {Platform.isTV ? (
        <Pressable
          hasTVPreferredFocus
          style={styles.focusAnchor}
          onPress={() => {
            setPaused(v => !v);
            bumpOverlay();
          }}
        />
      ) : (
        <Pressable style={styles.tapZone} onPress={bumpOverlay} />
      )}

      {seekHint && (
        <View style={styles.seekHintWrap}>
          <Text style={styles.seekHint}>{seekHint}</Text>
        </View>
      )}

      {showOverlay && (
        <View style={styles.overlay} pointerEvents="box-none">
          <View
            style={[
              styles.top,
              !Platform.isTV && {paddingTop: 16 + insets.top},
            ]}
            pointerEvents="auto">
            <Pressable
              style={({focused}) => [styles.backBtn, focused && styles.backBtnFocused]}
              onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>◀ Back</Text>
            </Pressable>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.subtitle}>
              {formatBytes(size)}
              {duration > 0 ? ` · ${formatTime(duration)}` : ''}
            </Text>
            {!Platform.isTV && (
              <Pressable
                style={({pressed}) => [
                  styles.rotateBtn,
                  isLandscape && styles.rotateBtnActive,
                  pressed && styles.rotateBtnPressed,
                ]}
                onPress={toggleLandscape}
                accessibilityLabel={isLandscape ? 'Exit landscape' : 'Rotate to landscape'}>
                <Text style={styles.rotateBtnIcon}>{isLandscape ? '⤡' : '⤢'}</Text>
              </Pressable>
            )}
          </View>

          <View
            style={[
              styles.bottom,
              !Platform.isTV && {paddingBottom: 16 + insets.bottom},
            ]}
            pointerEvents="auto">
            <View style={styles.progressWrap}>
              <Text style={styles.time}>{formatTime(position)}</Text>
              {Platform.isTV ? (
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, {width: `${progress * 100}%`}]} />
                </View>
              ) : (
                <SeekBar
                  progress={progress}
                  duration={duration}
                  enabled={seekEnabled}
                  onSeek={seconds => seekTo(seconds)}
                />
              )}
              <Text style={styles.time}>{formatTime(duration)}</Text>
            </View>

            {Platform.isTV ? (
              <View style={styles.controls}>
                <HintButton icon="◀◀" label="← Long left  –30s" />
                <HintButton icon="◀" label="← Left  –10s" />
                <HintButton icon={paused ? '▶' : '⏸'} label="OK  Play/Pause" primary />
                <HintButton icon="▶" label="Right →  +10s" />
                <HintButton icon="▶▶" label="Long right →  +30s" />
              </View>
            ) : (
              <View style={styles.touchControls}>
                <Pressable
                  style={({pressed}) => [
                    styles.touchBtn,
                    !seekEnabled && styles.touchBtnDisabled,
                    pressed && seekEnabled && styles.touchBtnPressed,
                  ]}
                  disabled={!seekEnabled}
                  onPress={() => seekBy(-30)}>
                  <Text style={styles.touchBtnIcon}>◀◀</Text>
                  <Text style={styles.touchBtnLabel}>–30s</Text>
                </Pressable>
                <Pressable
                  style={({pressed}) => [
                    styles.touchBtn,
                    !seekEnabled && styles.touchBtnDisabled,
                    pressed && seekEnabled && styles.touchBtnPressed,
                  ]}
                  disabled={!seekEnabled}
                  onPress={() => seekBy(-10)}>
                  <Text style={styles.touchBtnIcon}>◀</Text>
                  <Text style={styles.touchBtnLabel}>–10s</Text>
                </Pressable>
                <Pressable
                  style={({pressed}) => [
                    styles.touchBtn,
                    styles.touchBtnPrimary,
                    pressed && styles.touchBtnPrimaryPressed,
                  ]}
                  onPress={() => {
                    setPaused(v => !v);
                    bumpOverlay();
                  }}>
                  <Text style={styles.touchBtnIconPrimary}>{paused ? '▶' : '⏸'}</Text>
                </Pressable>
                <Pressable
                  style={({pressed}) => [
                    styles.touchBtn,
                    !seekEnabled && styles.touchBtnDisabled,
                    pressed && seekEnabled && styles.touchBtnPressed,
                  ]}
                  disabled={!seekEnabled}
                  onPress={() => seekBy(10)}>
                  <Text style={styles.touchBtnIcon}>▶</Text>
                  <Text style={styles.touchBtnLabel}>+10s</Text>
                </Pressable>
                <Pressable
                  style={({pressed}) => [
                    styles.touchBtn,
                    !seekEnabled && styles.touchBtnDisabled,
                    pressed && seekEnabled && styles.touchBtnPressed,
                  ]}
                  disabled={!seekEnabled}
                  onPress={() => seekBy(30)}>
                  <Text style={styles.touchBtnIcon}>▶▶</Text>
                  <Text style={styles.touchBtnLabel}>+30s</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      )}

      {!started && (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.amber} size="large" />
        </View>
      )}
    </View>
  );
}

function HintButton({
  icon,
  label,
  primary,
}: {
  icon: string;
  label: string;
  primary?: boolean;
}) {
  return (
    <View style={styles.hintBtn}>
      <View style={[styles.hintInner, primary && styles.hintInnerPrimary]}>
        <Text style={[styles.hintIcon, primary && styles.hintIconPrimary]}>{icon}</Text>
      </View>
      <Text style={styles.hintLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  focusAnchor: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  tapZone: {
    ...StyleSheet.absoluteFillObject,
  },
  touchControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  touchBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    gap: 2,
  },
  touchBtnDisabled: {
    opacity: 0.35,
  },
  touchBtnPressed: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  touchBtnPrimary: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  touchBtnPrimaryPressed: {
    backgroundColor: 'rgba(232,153,44,0.3)',
  },
  touchBtnIcon: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  touchBtnIconPrimary: {
    color: colors.amber,
    fontSize: 22,
  },
  touchBtnLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 8,
    fontFamily: 'monospace',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  backBtn: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  backBtnFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  backText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  title: {
    flex: 1,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  rotateBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotateBtnActive: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  rotateBtnPressed: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  rotateBtnIcon: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 16,
    fontFamily: 'monospace',
  },
  bottom: {
    padding: 16,
    gap: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  seekBarHit: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.amber,
  },
  time: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontFamily: 'monospace',
    minWidth: 48,
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 28,
  },
  hintBtn: {
    alignItems: 'center',
    gap: 5,
  },
  hintInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  hintInnerPrimary: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  hintIcon: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  hintIconPrimary: {
    color: colors.amber,
    fontSize: 16,
  },
  hintLabel: {
    color: 'rgba(255,255,255,0.28)',
    fontSize: 9,
    fontFamily: 'monospace',
  },
  seekHintWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  seekHint: {
    color: '#fff',
    fontSize: 52,
    fontWeight: '700',
    fontFamily: 'monospace',
    opacity: 0.85,
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
