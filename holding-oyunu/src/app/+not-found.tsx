import { Redirect } from 'expo-router';

import { useGame } from '@/store';

/** Bilinmeyen adresler (ör. web sürümünün alt dizinde açılması) oyuna ya da başlangıca döner. */
export default function NotFound() {
  const playing = useGame((s) => s.game !== null);
  return <Redirect href={playing ? '/' : '/baslangic'} />;
}
