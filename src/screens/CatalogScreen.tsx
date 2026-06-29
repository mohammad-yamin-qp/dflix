import React from 'react';
import {FlatList, Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import catalog from '../../assets/catalog.json';
import {DhakaFlixLogo} from '../components/DhakaFlixLogo';
import {colors, layout} from '../theme/tokens';
import type {Catalog, CatalogItem, RootStackParamList} from '../types';

const COLUMNS = Platform.isTV ? layout.gridColumns : 2;

type Props = NativeStackScreenProps<RootStackParamList, 'Catalog'>;

const catalogData = catalog as Catalog;

export function CatalogScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const items: (CatalogItem & {group: string})[] = catalogData.categories.flatMap(
    group => group.items.map(item => ({...item, group: group.group})),
  );

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.header,
          !Platform.isTV && {paddingTop: 24 + insets.top},
        ]}>
        <View style={styles.headerTop}>
          <DhakaFlixLogo size="sm" />
          <View style={styles.headerActions}>
            <Pressable
              style={({focused}) => [styles.actionBtn, focused && styles.actionBtnFocused]}
              onPress={() => navigation.navigate('Search')}>
              <Text style={styles.actionBtnText}>⌕ Search</Text>
            </Pressable>
            <Pressable
              style={({focused}) => [styles.actionBtn, focused && styles.actionBtnFocused]}
              onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.actionBtnText}>⚙ Settings</Text>
            </Pressable>
          </View>
        </View>
        <Text style={styles.subtitle}>Browse movies & TV from your LAN media servers</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.url}
        numColumns={COLUMNS}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({item, index}) => (
          <Pressable
            style={({focused}) => [styles.card, focused && styles.cardFocused]}
            hasTVPreferredFocus={index === 0}
            onPress={() => navigation.navigate('Browse', {url: item.url, title: item.label})}>
            <Text style={styles.group}>{item.group}</Text>
            <Text style={styles.label}>{item.label}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 6,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    backgroundColor: colors.surface,
  },
  actionBtnFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  actionBtnText: {
    color: colors.text,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  grid: {
    padding: 16,
    gap: 8,
  },
  row: {
    gap: 8,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 6,
    padding: 12,
    minHeight: 88,
    gap: 6,
  },
  cardFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  group: {
    color: colors.textDim,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
});
