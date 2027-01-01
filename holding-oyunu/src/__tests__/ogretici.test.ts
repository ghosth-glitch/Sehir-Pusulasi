import { createGame } from '@/game/engine';
import { settled, TUTORIAL } from '@/game/tutorial';

const step = (id: string) => TUTORIAL.find((x) => x.id === id)!;

test('doğru yere kendisi giden oyuncu geri çekilmez', () => {
  const s = createGame('Patron', 'Holding', 1);
  expect(settled(step('sirket'), s, '/sirket/gida-0')).toBe(true);
  expect(settled(step('sirket'), s, '/icerisi/gida-0')).toBe(true);
  expect(settled(step('icerisi'), s, '/icerisi/gida-0')).toBe(true);
  expect(settled(step('sirket'), s, '/banka')).toBe(false);
  expect(settled(step('altin'), s, '/varlik/altin')).toBe(false);
});
