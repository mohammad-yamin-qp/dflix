import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  ToastAndroid,
  View,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {colors} from '../theme/tokens';
import type {DirectoryEntry} from '../types';

type Props = {
  entry: DirectoryEntry;
  onClose: () => void;
};

export function URLContextMenu({entry, onClose}: Props) {
  const copy = () => {
    Clipboard.setString(entry.href);
    ToastAndroid.show('URL copied to clipboard', ToastAndroid.SHORT);
    onClose();
  };

  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Copy URL</Text>
            <Text style={styles.name} numberOfLines={2}>
              {entry.name}
            </Text>
          </View>

          <View style={styles.urlBox}>
            <Text style={styles.url} numberOfLines={4} selectable>
              {entry.href}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              hasTVPreferredFocus
              style={({focused}) => [
                styles.btn,
                styles.btnPrimary,
                focused && styles.btnPrimaryFocused,
              ]}
              onPress={copy}>
              <Text style={styles.btnPrimaryText}>⎘  Copy URL</Text>
            </Pressable>

            <Pressable
              style={({focused}) => [
                styles.btn,
                styles.btnSecondary,
                focused && styles.btnSecondaryFocused,
              ]}
              onPress={onClose}>
              <Text style={styles.btnSecondaryText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  panel: {
    width: '100%',
    maxWidth: 560,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 4,
  },
  eyebrow: {
    color: colors.amber,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  name: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  urlBox: {
    padding: 20,
    backgroundColor: colors.surface2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  url: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    borderWidth: 2,
  },
  btnPrimary: {
    backgroundColor: colors.amber,
    borderColor: 'transparent',
  },
  btnPrimaryFocused: {
    backgroundColor: colors.amberDim,
    borderColor: colors.text,
  },
  btnPrimaryText: {
    color: colors.bg,
    fontWeight: '700',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  btnSecondaryFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.amberGlow,
  },
  btnSecondaryText: {
    color: colors.textMuted,
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
