import React from 'react';
import {Image, StyleSheet, Text, View, ActivityIndicator} from 'react-native';
import {colors} from '../theme/tokens';

type Props = {
  uri?: string | null;
  loading?: boolean;
  fallbackIcon: string;
  fallbackColor: string;
};

export function PosterImage({uri, loading, fallbackIcon, fallbackColor}: Props) {
  const [failed, setFailed] = React.useState(false);
  const showImage = !loading && !!uri && !failed;

  return (
    <View style={[styles.container, !showImage && {backgroundColor: `${fallbackColor}22`}]}>
      {loading ? (
        <ActivityIndicator color={colors.amber} />
      ) : showImage ? (
        <Image
          source={{uri}}
          style={styles.image}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={[styles.icon, {color: fallbackColor}]}>{fallbackIcon}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  icon: {
    fontSize: 28,
  },
});
