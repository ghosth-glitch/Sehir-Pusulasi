// Node türleri uygulama koduna sızmasın diye gereken kısım burada tanımlı
const { createHash } = jest.requireActual<{ createHash: (a: string) => { update: (b: unknown) => { digest: (e: string) => string } } }>('crypto');
const { readdirSync, readFileSync } = jest.requireActual<{ readdirSync: (d: string) => string[]; readFileSync: (f: string) => unknown }>('fs');

// Yer tutucu olarak kopyalanan bir resim oyunda unutulmasın
test.each(['sahne', 'ic', 'olay', 'varlik'])('%s klasöründe birbirinin kopyası resim yok', (dir) => {
  const root = `assets/${dir}`;
  const seen = new Map<string, string>();
  const copies: string[] = [];
  for (const f of readdirSync(root).filter((n) => n.endsWith('.webp'))) {
    const h = createHash('sha256').update(readFileSync(`${root}/${f}`)).digest('hex');
    if (seen.has(h)) copies.push(`${f} = ${seen.get(h)}`);
    seen.set(h, f);
  }
  expect(copies).toEqual([]);
});
