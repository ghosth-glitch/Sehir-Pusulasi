import { ASSETS, ASSET_IDS, SECTORS, STORE_SIZES, UPGRADE_IDS } from '@/game/data';
import { tl } from '@/game/format';
import { goalReward, GOALS } from '@/game/goals';
import type { GameState } from '@/game/types';
import { buzz, play, type SoundName } from '@/sound';
import { useGame } from '@/store';

import { useFx } from './bus';

/** Oyuncunun hamlesinde (gün ilerlemeden) kasadaki değişime uygun ses */
function moveSound(s: GameState, p: GameState): SoundName | null {
  for (const id of ASSET_IDS) {
    if (s.positions[id]?.qty !== p.positions[id]?.qty) return ASSETS[id].currency === 'TRY' ? 'can' : s.cash > p.cash ? 'para' : 'satinal';
  }
  if (s.firms.length > p.firms.length) return 'insaat';
  for (const f of s.firms) {
    const old = p.firms.find((x) => x.id === f.id);
    if (!old) continue;
    if (UPGRADE_IDS.some((u) => f.up[u] > old.up[u])) return 'insaat';
    if (Object.keys(f.exports).length > Object.keys(old.exports).length) return 'satinal';
  }
  const delta = s.cash - p.cash;
  return delta >= 1 ? 'para' : delta <= -1 ? 'gider' : null;
}

function react(s: GameState, p: GameState) {
  const fx = useFx.getState();
  const sameDay = s.day === p.day;
  const delta = s.cash - p.cash;
  if (sameDay && Math.abs(delta) >= 1) fx.cashFlash(delta);

  let big = false;
  for (const f of s.firms) {
    const old = p.firms.find((x) => x.id === f.id);
    if (old && f.store > old.store) {
      big = true;
      fx.celebrate({ kind: 'asama', title: `${STORE_SIZES[f.store].label} ${SECTORS[f.sector].shop.toLocaleLowerCase('tr-TR')}`, body: `${f.name} büyüdü. Yeni yerin müşterilerini bekliyor.`, art: `oda:${f.sector}:${f.store}`, icon: 'store-plus' });
    }
    if (old && f.branches > old.branches) play('insaat');
    if (!old || f.stage <= old.stage) continue;
    big = true;
    fx.celebrate({ kind: 'asama', title: SECTORS[f.sector].stages[f.stage], body: `${f.name} ${f.stage + 1}. aşamaya geçti.`, art: `sahne:${f.sector}:${f.stage}`, icon: SECTORS[f.sector].icon });
  }
  for (const [key, label] of [['tr', 'Türkiye 100'], ['world', 'Dünya 100']] as const) {
    if (p.bestRank[key] !== null || s.bestRank[key] === null) continue;
    big = true;
    fx.celebrate({ kind: 'liste', title: `${label} listesindesin`, body: `${s.playerName}, listeye ${s.bestRank[key]}. sıradan girdi.`, art: 'kupa', icon: 'trophy' });
  }
  const reached = s.goals.filter((id) => !p.goals.includes(id));
  for (const id of reached) {
    const g = GOALS.find((x) => x.id === id);
    // Aşama ve liste zaten büyük kutlanıyor; aynı şeyi iki kez söyleme
    if (g && !big && s.tutorial === null) fx.celebrate({ kind: 'hedef', title: g.title, body: g.reward ? `Hedef tamamlandı. ${tl(goalReward(g, s.macro.cpi))} girişimci desteği kasanda.` : 'Hedef tamamlandı', art: 'hedef', icon: 'flag-checkered' });
  }

  if (big) {
    play('fanfar');
    buzz('guclu');
  } else if (reached.length) {
    play('hedef');
    buzz('basari');
  } else if (s.bankrupt && !p.bankrupt) {
    play('kotu');
    buzz('uyari');
  } else if (s.pending && !p.pending) {
    play('karar');
    buzz('secim');
  } else if ((s.cash < 0 && p.cash >= 0) || (s.macro.regime === 'kriz' && p.macro.regime !== 'kriz')) {
    play('kotu');
    buzz('uyari');
  } else if (sameDay) {
    const name = moveSound(s, p);
    if (name) play(name);
  }
}

/** Oyun durumundaki değişimleri ses ve kutlamaya çevirir; kök düzende bir kez başlatılır. */
export function watchGame(): () => void {
  return useGame.subscribe((s, p) => {
    if (s.toast && s.toast !== p.toast && s.toast.bad) {
      play('uyari');
      buzz('uyari');
    }
    if (s.game === p.game) return;
    if (!s.game || !p.game) {
      useFx.getState().clear();
      return;
    }
    react(s.game, p.game);
  });
}
