import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { VideoSource } from '@/content/howto';
import { colors, radius } from '@/core/theme';

/** Video kapağı: koyu zemin üzerinde büyük oynat simgesi */
export function VideoThumb({ size = 'md', label, style }: { size?: 'md' | 'lg'; label?: string; style?: StyleProp<ViewStyle> }) {
  const big = size === 'lg';
  return (
    <View style={[styles.box, style]}>
      <View style={[styles.play, big && styles.playBig]}>
        <Ionicons name="play" size={big ? 44 : 28} color={colors.primary} style={{ marginLeft: big ? 6 : 4 }} />
      </View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

function Player({ source }: { source: VideoSource }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
  });
  return <VideoView player={player} style={styles.box} allowsPictureInPicture nativeControls contentFit="contain" />;
}

/** Nasıl yapılır videosu: video eklenmişse oynatıcı, yoksa kapak */
export function HowToVideo({ source }: { source?: VideoSource }) {
  if (source) return <Player source={source} />;
  return <VideoThumb size="lg" label="Video yakında eklenecek" />;
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: 10,
  },
  play: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  playBig: { width: 84, height: 84, borderRadius: 42 },
  label: { color: '#D6EEE0', fontSize: 15, fontWeight: '700' },
});
