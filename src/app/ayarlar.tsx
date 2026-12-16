import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share } from 'react-native';

import { CONTENT_META } from '@/content/meta';
import { confirmAsk, notify } from '@/core/dialog';
import { applyUpdate, checkAndFetchUpdate, getVersionInfo } from '@/core/services/updates';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Card, ChipGroup, Field, P, Row, Screen, Section, Small, Toggle } from '@/core/ui';
import { formatDateTime } from '@/domain/time';

export default function Settings() {
  const router = useRouter();
  const settings = useStore((s) => s.settings);
  const update = useStore((s) => s.updateSettings);
  const loadDemo = useStore((s) => s.loadDemoData);
  const resetAll = useStore((s) => s.resetAll);
  const [newCg, setNewCg] = useState('');
  const [checking, setChecking] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const v = getVersionInfo();

  const addCaregiver = () => {
    const n = newCg.trim();
    if (!n || settings.caregivers.includes(n)) return;
    update({ caregivers: [...settings.caregivers, n], activeCaregiver: settings.activeCaregiver ?? n });
    setNewCg('');
  };

  const check = async () => {
    setChecking(true);
    const r = await checkAndFetchUpdate();
    setChecking(false);
    if (r === 'indirildi') setUpdateReady(true);
    else notify(r === 'guncel' ? 'Uygulama güncel' : r === 'desteklenmiyor' ? 'Bu derlemede OTA güncelleme kapalı (geliştirme modu)' : 'Güncelleme denetlenemedi');
  };

  return (
    <Screen>
      <Section title="Bakımverenler">
        <Small>Şu an bakımı yapan kişiyi seçin; ilaç ve görev kayıtları bu kişi adına tutulur.</Small>
        {settings.caregivers.length ? (
          <ChipGroup options={settings.caregivers.map((c) => ({ value: c, label: c }))} value={settings.activeCaregiver} onChange={(x) => update({ activeCaregiver: x as string })} />
        ) : null}
        <Row>
          <Field label="Yeni bakımveren" value={newCg} onChangeText={setNewCg} placeholder="Örn. Baba, Anneanne" flex />
          <Button title="Ekle" onPress={addCaregiver} style={{ marginTop: 20 }} />
        </Row>
        {settings.caregivers.map((c) => (
          <Row key={c}>
            <P style={{ flex: 1 }}>{c}</P>
            <Pressable
              accessibilityLabel={`${c} sil`}
              onPress={() => update({ caregivers: settings.caregivers.filter((x) => x !== c), activeCaregiver: settings.activeCaregiver === c ? undefined : settings.activeCaregiver })}
            >
              <Ionicons name="close-circle-outline" size={20} color={colors.textMuted} />
            </Pressable>
          </Row>
        ))}
      </Section>

      <Section title="Bildirimler">
        <Toggle
          label="Bakım hatırlatıcıları"
          description="İlaç, beslenme, pozisyon ve izlem saatlerinde bildirim"
          value={settings.notificationsEnabled}
          onChange={(x) => update({ notificationsEnabled: x })}
        />
      </Section>

      <Section title="Araştırma">
        <Field label="Katılımcı kodu" value={settings.participantCode ?? ''} onChangeText={(x) => update({ participantCode: x || undefined })} autoCapitalize="characters" />
      </Section>

      <Section title="Uygulama hakkında">
        <Card>
          <P>Sürüm {v.appVersion}{v.channel ? ` · kanal: ${v.channel}` : ''}</P>
          <Small>İçerik sürümü {v.contentVersion} · {CONTENT_META.reviewStatus === 'taslak' ? 'klinik onay bekliyor' : `onaylayan: ${CONTENT_META.reviewedBy}`}</Small>
          {v.updateId ? <Small>Güncelleme: {v.updateId.slice(0, 8)}{v.createdAt ? ` · ${formatDateTime(v.createdAt)}` : ''}</Small> : null}
          {updateReady ? (
            <Button title="Güncellemeyi uygula ve yeniden başlat" icon="refresh" variant="success" onPress={() => applyUpdate()} />
          ) : (
            <Button title="Güncellemeleri denetle" icon="cloud-download-outline" variant="secondary" onPress={check} loading={checking} />
          )}
        </Card>
        <Button title="Sık sorulan sorular" variant="ghost" icon="help-circle-outline" onPress={() => router.push('/sss')} />
      </Section>

      <Section title="Verilerim">
        <Button
          title="Tüm verileri dışa aktar (yedek)"
          variant="secondary"
          icon="download-outline"
          onPress={() => {
            const { ...data } = useStore.getState();
            const plain = JSON.parse(JSON.stringify(data));
            Share.share({ title: 'Bakım Pusulası yedeği', message: JSON.stringify(plain) });
          }}
        />
        <Button
          title="Örnek verileri yükle"
          variant="ghost"
          icon="flask-outline"
          onPress={async () => {
            if (await confirmAsk('Örnek veriler', 'Mevcut verilerin yerine kurgusal örnek hasta verisi yüklenecek.', 'Yükle')) loadDemo();
          }}
        />
        <Button
          title="Tüm verileri sil"
          variant="danger"
          icon="trash"
          onPress={async () => {
            if (await confirmAsk('Tüm veriler silinsin mi?', 'Profil, ilaçlar ve tüm kayıtlar bu cihazdan kalıcı olarak silinir.', 'Sil')) resetAll();
          }}
        />
      </Section>
    </Screen>
  );
}
