import React from 'react';
import {Platform, StyleSheet, Text, View} from 'react-native';
import {FocusableCard} from './FocusableCard';
import {URLContextMenu} from './URLContextMenu';
import {colors, layout} from '../theme/tokens';
import type {DirectoryEntry} from '../types';

const COLUMNS = Platform.isTV ? layout.gridColumns : 2;

type Props = {
  folders: DirectoryEntry[];
  files: DirectoryEntry[];
  onOpen: (entry: DirectoryEntry) => void;
  loadPosters?: boolean;
};

export function FileGrid({folders, files, onOpen, loadPosters = false}: Props) {
  const [focusedKey, setFocusedKey] = React.useState<string | null>(null);
  const [menuEntry, setMenuEntry] = React.useState<DirectoryEntry | null>(null);

  const renderSection = (label: string, items: DirectoryEntry[], firstSection: boolean) => {
    if (items.length === 0) {
      return null;
    }
    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          {label} · {items.length} items
        </Text>
        <View style={styles.grid}>
          {items.map((item, index) => (
            <View key={item.href} style={styles.cell}>
              <FocusableCard
                entry={item}
                focused={focusedKey === item.href}
                onFocus={() => setFocusedKey(item.href)}
                onPress={() => onOpen(item)}
                onLongPress={() => setMenuEntry(item)}
                loadPoster={loadPosters}
                hasTVPreferredFocus={index === 0 && firstSection}
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderSection('Folders', folders, true)}
      {renderSection('Files', files, folders.length === 0)}
      {menuEntry && (
        <URLContextMenu
          entry={menuEntry}
          onClose={() => setMenuEntry(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    color: colors.textDim,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontFamily: 'monospace',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    flexBasis: `${100 / COLUMNS}%`,
    paddingRight: 8,
    paddingBottom: 8,
  },
});
