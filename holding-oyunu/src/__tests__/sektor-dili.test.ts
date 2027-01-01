import { CAMPAIGN_IDS, CAMPAIGNS, SECTOR_IDS, SECTORS } from '@/game/data';
import { campaignOf, WORDING } from '@/game/wording';

const glyphs = require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json') as Record<string, number>;

describe.each(SECTOR_IDS)('%s kendi diliyle konuşur', (sector) => {
  it('kampanya metni gerçek süre ve indirimi söyler', () => {
    for (const id of CAMPAIGN_IDS) {
      const c = campaignOf(sector, id);
      expect(c.desc).toMatch(new RegExp(`(^|\\D)${CAMPAIGNS[id].days} gün`));
      const off = Math.round((1 - CAMPAIGNS[id].price) * 100);
      if (off) expect(c.desc).toContain(`%${off}`);
      else expect(c.desc).not.toContain('%');
      if (CAMPAIGNS[id].morale < 0) expect(c.desc).toMatch(/ama (ekip|ustalar)/);
      expect(glyphs[c.icon]).toBeDefined();
      expect(c).toMatchObject({ days: CAMPAIGNS[id].days, cost: CAMPAIGNS[id].cost, demand: CAMPAIGNS[id].demand });
    }
  });
  it('açıklamaları başka sektörden kopya değildir', () => {
    const lines = (x: (typeof SECTOR_IDS)[number]) => { const w = WORDING[x]; return [...CAMPAIGN_IDS.map((id) => w.campaigns[id].desc), w.bigger, w.branch, w.renew[1], w.renew[3], w.maintained, w.capacity, w.automation]; };
    const others = new Set(SECTOR_IDS.filter((x) => x !== sector).flatMap(lines));
    for (const line of lines(sector)) expect(others.has(line)).toBe(false);
  });
  it('dükkânı olmayan iş dükkân diliyle anlatılmaz', () => {
    if (!SECTORS[sector].service) return;
    expect(JSON.stringify(WORDING[sector])).not.toMatch(/vitrin(?!":)|mağazay|mağazad|rafta|tezgâh|dükkân/);
  });
});
