import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { notify } from '@/core/dialog';
import { teleClient } from '@/core/services/api';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Badge, Callout, Card, ChipGroup, ListItem, P, Row, Screen, Section, Small } from '@/core/ui';
import { formatDate, formatDateTime } from '@/domain/time';

type Tab = 'mesaj' | 'takip';

export default function TeleScreen() {
  const router = useRouter();
  const messages = useStore((s) => s.messages);
  const followUps = useStore((s) => s.followUps);
  const sendMessage = useStore((s) => s.sendMessage);
  const markSynced = useStore((s) => s.markMessagesSynced);
  const toggleFollowUp = useStore((s) => s.toggleFollowUp);
  const [tab, setTab] = useState<Tab>('mesaj');
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<{ uri: string; type: 'image' | 'video' } | null>(null);

  // Çevrimdışı kuyruğu gönder
  useEffect(() => {
    const pending = messages.filter((m) => !m.synced);
    if (!pending.length || !teleClient.connected) return;
    teleClient.sendMessages(pending).then(markSynced).catch(() => {});
  }, [messages, markSynced]);

  const pick = async (camera: boolean) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return notify('İzin gerekli', 'Fotoğraf göndermek için izin verin.');
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images', 'videos'], quality: 0.6, videoMaxDuration: 30 };
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled && res.assets[0]) setAttachment({ uri: res.assets[0].uri, type: res.assets[0].type === 'video' ? 'video' : 'image' });
  };

  const send = () => {
    if (!text.trim() && !attachment) return;
    sendMessage({ text: text.trim(), attachmentUri: attachment?.uri, attachmentType: attachment?.type });
    setText('');
    setAttachment(null);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Sağlık ekibim' }} />
      {!teleClient.connected ? (
        <Callout tone="info" title="Sunucu bağlantısı yapılandırılmadı">
          Mesajlarınız cihazda kuyruğa alınır ve bağlantı kurulduğunda ekibinize iletilir. Acil durumlarda mesaj yerine 112’yi arayın.
        </Callout>
      ) : null}
      <ChipGroup
        options={[
          { value: 'mesaj', label: 'Mesajlar' },
          { value: 'takip', label: 'Takip planı' },
        ]}
        value={tab}
        onChange={(v) => setTab(v as Tab)}
      />

      {tab === 'mesaj' ? (
        <>
          <Row>
            <View style={{ flex: 1 }}>
              <ListItem icon="clipboard" title="Belirti formu" subtitle="Değerlendir ve ekibe gönder" onPress={() => router.push('/erken-uyari')} />
            </View>
          </Row>
          <View style={{ gap: spacing.sm }}>
            {messages.length === 0 ? <Small>Henüz mesaj yok. Sağlık ekibinize soru, fotoğraf veya video gönderebilirsiniz.</Small> : null}
            {messages.map((m) => (
              <View key={m.id} style={[styles.bubble, m.from === 'aile' ? styles.mine : styles.theirs]}>
                {m.attachmentUri && m.attachmentType === 'image' ? <Image source={{ uri: m.attachmentUri }} style={styles.img} /> : null}
                {m.attachmentUri && m.attachmentType === 'video' ? <Small>🎥 Video eki</Small> : null}
                {m.text ? <Text style={[styles.msg, m.from === 'aile' && { color: colors.white }]}>{m.text}</Text> : null}
                <Text style={[styles.meta, m.from === 'aile' && { color: '#CFE7EA' }]}>
                  {formatDateTime(m.at)}
                  {m.from === 'aile' ? (m.synced ? ' · iletildi' : ' · kuyrukta') : ''}
                </Text>
              </View>
            ))}
          </View>
          {attachment ? (
            <Row>
              <Badge label={attachment.type === 'image' ? 'Fotoğraf eklendi' : 'Video eklendi'} />
              <Pressable onPress={() => setAttachment(null)}>
                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
              </Pressable>
            </Row>
          ) : null}
          <View style={styles.composer}>
            <Pressable accessibilityLabel="Fotoğraf çek" onPress={() => pick(true)} style={styles.iconBtn}>
              <Ionicons name="camera" size={22} color={colors.primary} />
            </Pressable>
            <Pressable accessibilityLabel="Galeriden seç" onPress={() => pick(false)} style={styles.iconBtn}>
              <Ionicons name="image" size={22} color={colors.primary} />
            </Pressable>
            <TextInput value={text} onChangeText={setText} placeholder="Mesaj yazın…" style={styles.input} multiline placeholderTextColor={colors.textMuted} />
            <Pressable accessibilityLabel="Gönder" onPress={send} style={[styles.iconBtn, { backgroundColor: colors.primary }]}>
              <Ionicons name="send" size={20} color={colors.white} />
            </Pressable>
          </View>
        </>
      ) : (
        <Section title="Taburculuk sonrası takip akışı">
          {followUps.length === 0 ? <Small>Profilde taburculuk tarihi girildiğinde 48-72. saat, 7., 14. ve 30. gün takipleri otomatik planlanır.</Small> : null}
          {followUps.map((f) => {
            const overdue = !f.done && new Date(f.dueDate) < new Date();
            return (
              <Card key={f.id} onPress={() => toggleFollowUp(f.id)}>
                <Row>
                  <Ionicons name={f.done ? 'checkmark-circle' : f.kind === 'video' ? 'videocam' : f.kind === 'telefon' ? 'call' : 'clipboard'} size={22} color={f.done ? colors.green : overdue ? colors.red : colors.primary} />
                  <View style={{ flex: 1 }}>
                    <P style={{ fontWeight: '700' }}>{f.label}</P>
                    <Small>
                      {formatDate(f.dueDate)}
                      {f.done && f.doneAt ? ` · tamamlandı ${formatDate(f.doneAt)}` : overdue ? ' · gecikti' : ''}
                    </Small>
                  </View>
                </Row>
              </Card>
            );
          })}
          <Small>Görüşme tamamlandığında karta dokunarak işaretleyin. Görüntülü görüşme bağlantısı ekibiniz tarafından mesajla iletilir.</Small>
        </Section>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: '85%', borderRadius: radius.lg, padding: spacing.md, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  msg: { fontSize: 15, color: colors.text, lineHeight: 21 },
  meta: { fontSize: 11, color: colors.textMuted },
  img: { width: 200, height: 150, borderRadius: radius.md },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 6 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  input: { flex: 1, minHeight: 40, maxHeight: 120, fontSize: 15, color: colors.text, paddingHorizontal: 8, paddingVertical: 8 },
});
