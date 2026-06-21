import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  TextInput,
  View,
  type TextStyle,
} from 'react-native';
import { Send } from 'lucide-react-native';
import type { RelayMessage } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { AppText } from './ui/AppText';
import { PressableScale } from './ui/PressableScale';

const WEB_NO_OUTLINE = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as TextStyle | null;

/** Chat-style relay thread + composer. Owner messages align right (accent), finder left (glass). */
export function RelayThread({
  messages,
  accent,
  onSend,
  sending,
  emptyHint = 'No messages yet.',
}: {
  messages: RelayMessage[];
  accent: string;
  onSend: (body: string) => void;
  sending?: boolean;
  emptyHint?: string;
}) {
  const [text, setText] = useState('');
  const canSend = !!text.trim() && !sending;
  const send = () => {
    const body = text.trim();
    if (!body || sending) return;
    onSend(body);
    setText('');
  };

  return (
    <View style={{ gap: 14 }}>
      {messages.length === 0 ? (
        <AppText variant="muted">{emptyHint}</AppText>
      ) : (
        <View style={{ gap: 10 }}>
          {messages.map((m) => {
            const mine = m.fromRole === 'owner';
            return (
              <View
                key={m.id}
                style={[styles.row, { justifyContent: mine ? 'flex-end' : 'flex-start' }]}>
                <View
                  style={[
                    styles.bubble,
                    mine
                      ? { backgroundColor: `${accent}26`, borderColor: `${accent}66` }
                      : styles.theirs,
                  ]}>
                  <AppText variant="body" style={{ fontSize: 15 }}>
                    {m.body}
                  </AppText>
                  <AppText variant="muted" style={styles.meta}>
                    {mine ? 'You' : 'Finder'} · {timeAgo(m.createdAt)}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.composer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Write a message…"
          placeholderTextColor="#5A5A70"
          style={[styles.input, WEB_NO_OUTLINE]}
          multiline
          maxLength={2000}
          selectionColor={accent}
        />
        <PressableScale
          accessibilityLabel="Send message"
          onPress={send}
          disabled={!canSend}
          style={[styles.sendBtn, { backgroundColor: accent, opacity: canSend ? 1 : 0.45 }]}>
          {sending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Send size={18} color="#fff" strokeWidth={2.4} />
          )}
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  bubble: {
    maxWidth: '86%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  theirs: { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)' },
  meta: { fontSize: 11, marginTop: 4, color: '#8A8AA0' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: '#F4F4FA',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'web' ? 14 : 12,
    paddingBottom: Platform.OS === 'web' ? 14 : 12,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
