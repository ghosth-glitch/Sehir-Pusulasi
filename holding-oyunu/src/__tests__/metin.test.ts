import { SECTOR_IDS, SECTORS } from '@/game/data';
import { advice } from '@/game/advice';
import { CHOICES } from '@/game/choices';
import { createGame, openFirm, renewProducts } from '@/game/engine';
import { salesTips } from '@/game/sales';
import type { Firm, GameState, SectorId } from '@/game/types';

/* Hizmet satan işletmede (otel, restoran, taşımacılık, yazılım) mal ve fabrika sözü geçmemeli */
const GOODS = /hammadde|makine|üretim|fabrika|imalat|raf(lar|ta)|\bmağaza|depo(da|su)/i;
const services = SECTOR_IDS.filter((id) => SECTORS[id].service);

const start = (sector: SectorId, patch: Partial<Firm> = {}): GameState => {
  const r = openFirm({ ...createGame('Test', 'Test Holding', 11), tutorial: null, cash: 1e12 }, sector, 'Deneme');
  if (!r.ok) throw new Error(r.message);
  return { ...r.state, firms: [{ ...r.state.firms[0], ...patch }] };
};
const STATES: Partial<Firm>[] = [{}, { cond: 30 }, { fresh: 30 }, { slump: 10 }, { closedDays: 5 }, { price: 1.4 }, { staffing: 0.5 }, { stage: 3, quality: 80 }];

test.each(services)('%s: öneri ve uyarılar hizmet diliyle konuşur', (sector) => {
  for (const patch of STATES) {
    const s = start(sector, patch);
    const [f] = s.firms;
    expect(advice(s, f).text).not.toMatch(GOODS);
    for (const t of salesTips(s, f)) expect(`${t.title} ${t.body} ${t.action?.label ?? ''}`).not.toMatch(GOODS);
  }
  const r = renewProducts(start(sector, { fresh: 20 }), start(sector).firms[0].id);
  expect(r.ok).toBe(true);
  expect(r.message).not.toMatch(GOODS);
});

test.each(services)('%s: çıkan olay kartları hizmete uyar', (sector) => {
  for (const stage of [0, 2, 4]) {
    const s = start(sector, { stage, morale: 40 });
    const [f] = s.firms;
    for (const c of CHOICES) {
      if (!c.needsFirm || c.id === 'zam' || (c.when && !c.when(s, f))) continue;
      expect(`${c.id}: ${c.title(f)} ${c.body(1000, f)}`).not.toMatch(GOODS);
    }
  }
});

test('her sektörün girdi adı var; hizmette “hammadde” denmez', () => {
  for (const id of SECTOR_IDS) expect(SECTORS[id].input.length).toBeGreaterThan(3);
  for (const id of services) expect(SECTORS[id].input).not.toMatch(GOODS);
});
