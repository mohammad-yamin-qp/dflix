import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {colors} from '../theme/tokens';

type Crumb = {
  label: string;
  url: string;
};

type Props = {
  crumbs: Crumb[];
  onNavigate: (url: string) => void;
};

export function BreadcrumbBar({crumbs, onNavigate}: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.wrap}>
      <View style={styles.row}>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <React.Fragment key={crumb.url}>
              {index > 0 && <Text style={styles.sep}>/</Text>}
              <Pressable disabled={isLast} onPress={() => onNavigate(crumb.url)}>
                <Text style={[styles.crumb, isLast && styles.crumbActive]}>
                  {crumb.label}
                </Text>
              </Pressable>
            </React.Fragment>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minWidth: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  crumb: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'monospace',
  },
  crumbActive: {
    color: colors.text,
  },
  sep: {
    color: colors.border2,
    fontSize: 11,
  },
});
