import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { VIDEOS, type VideoItem } from '@/content/education';
import { useStore } from '@/core/store';
import { colors, radius } from '@/core/theme';
import { Button, EmptyState, H2, P, Screen, Small } from '@/core/ui';

function Player({ url, onEnd }: { url: string; onEnd: () => void }) {
  const player = useVideoPlayer(url, (p) => {
    p.loop = false;
  });
  useEffect(() => {
    const sub = player.addListener('playToEnd', onEnd);
    return () => sub.remove();
  }, [player, onEnd]);
  return <VideoView player={player} style={styles.video} allowsPictureInPicture nativeControls />;
}

export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const v: VideoItem | undefined = VIDEOS.find((x) => x.id === id);
  const markWatched = useStore((s) => s.markWatched);
  const watched = useStore((s) => s.watched.find((w) => w.id === id));

  if (!v) return <Screen><EmptyState icon="help" title="Video bulunamadı" /></Screen>;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Eğitim videosu' }} />
      {v.url ? (
        <Player url={v.url} onEnd={() => markWatched(v.id)} />
      ) : (
        <View style={[styles.video, styles.placeholder]}>
          <Ionicons name="videocam-outline" size={48} color={colors.white} />
          <P style={{ color: colors.white, textAlign: 'center' }}>Bu video klinik ekip tarafından çekildikten sonra eklenecek.</P>
        </View>
      )}
      <H2>{v.title}</H2>
      <Small>
        {v.minutes} dk{watched ? ` · ${watched.count} kez izlendi` : ''}
      </Small>
      <Button title="İzledim olarak işaretle" icon="checkmark" variant={watched ? 'secondary' : 'primary'} onPress={() => markWatched(v.id)} />
      {v.guideId ? <Button title="Sonra uygula: rehber ve beceri listesi" icon="checkbox-outline" variant="secondary" onPress={() => router.push(`/rehber/${v.guideId}`)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.lg, backgroundColor: '#000' },
  placeholder: { alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, backgroundColor: colors.primaryDark },
});
