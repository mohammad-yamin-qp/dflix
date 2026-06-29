import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

type Size = 'xs' | 'sm' | 'md';

const SIZES: Record<Size, {d: number; text: number; gap: number; offset: number}> = {
  xs: {d: 20, text: 9,  gap: 4, offset: 2},
  sm: {d: 28, text: 11, gap: 5, offset: 3},
  md: {d: 42, text: 15, gap: 7, offset: 4},
};

export function DhakaFlixLogo({size = 'sm'}: {size?: Size}) {
  const sc = SIZES[size];
  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.d,
          {
            fontSize: sc.d,
            lineHeight: sc.d * 1.05,
            textShadowOffset: {width: sc.offset, height: sc.offset},
          },
        ]}>
        D
      </Text>
      <Text style={[styles.wordmark, {fontSize: sc.text, marginLeft: sc.gap}]}>
        HAKAFLIX
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  d: {
    color: '#E50914',
    fontWeight: '900',
    textShadowColor: '#5C0009',
    textShadowRadius: 0,
  },
  wordmark: {
    color: '#E8992C',
    fontWeight: '700',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
});
