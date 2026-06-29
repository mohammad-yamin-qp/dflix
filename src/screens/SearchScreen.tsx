import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import catalog from '../../assets/catalog.json';
import {colors} from '../theme/tokens';
import type {Catalog, CatalogItem, RootStackParamList} from '../types';

const COLUMNS = Platform.isTV ? 4 : 2;

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

const catalogData = catalog as Catalog;
const ALL_ITEMS: (CatalogItem & {group: string})[] = catalogData.categories.flatMap(
  group => group.items.map(item => ({...item, group: group.group})),
);

export function SearchScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = React.useState('');
  const inputRef = React.useRef<TextInput>(null);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return ALL_ITEMS;
    }
    return ALL_ITEMS.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [query]);

  React.useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.header,
          !Platform.isTV && {paddingTop: 16 + insets.top},
        ]}>
        <Pressable
          style={({focused}) => [styles.backBtn, focused && styles.backBtnFocused]}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>◀</Text>
        </Pressable>
        <View style={styles.inputWrap}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            style={styles.input}
            placeholder="Search categories…"
            placeholderTextColor={colors.textDim}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.meta}>
        <Text style={styles.metaText}>
          {query.trim()
            ? `${results.length} result${results.length !== 1 ? 's' : ''} for "${query.trim()}"`
            : `${ALL_ITEMS.length} categories`}
        </Text>
      </View>

      {results.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>⌕</Text>
          <Text style={styles.emptyText}>No categories match "{query.trim()}"</Text>
          <Text style={styles.emptyHint}>Try a different keyword</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.url}
          numColumns={COLUMNS}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          renderItem={({item, index}) => (
            <Pressable
              style={({focused}) => [styles.card, focused && styles.cardFocused]}
              hasTVPreferredFocus={index === 0}
              onPress={() =>
                navigation.navigate('Browse', {url: item.url, title: item.label})
              }>
              <Text style={styles.group}>{item.group}</Text>
              <Text style={styles.label}>{item.label}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: 'rgba(8,13,22,0.97)',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  backBtnText: {
    color: colors.text,
    fontSize: 16,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 12,
  },
  searchIcon: {
    color: colors.textMuted,
    fontSize: 18,
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    paddingVertical: 10,
    fontFamily: 'monospace',
  },
  clearBtn: {
    padding: 6,
  },
  clearBtnText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  meta: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaText: {
    color: colors.textDim,
    fontSize: 10,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    letterSpacing: 1,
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
    padding: 14,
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
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyIcon: {
    fontSize: 48,
    color: colors.textDim,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 16,
  },
  emptyHint: {
    color: colors.textDim,
    fontSize: 12,
  },
});
