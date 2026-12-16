/**
 * Kalıcı veri şeması göçleri.
 *
 * Yeni bir sürümde depolanan verinin yapısı değişirse:
 *  1. `STORE_VERSION` değerini bir artırın.
 *  2. `migrations` nesnesine `[yeniSürüm]: (state) => ...` adımını ekleyin.
 * Böylece kullanıcıların cihazındaki eski veriler güncellemeden sonra kaybolmaz.
 */
export const STORE_VERSION = 1;

type AnyState = Record<string, unknown>;

export const migrations: Record<number, (state: AnyState) => AnyState> = {
  // Örnek:
  // 2: (s) => ({ ...s, yeniAlan: [] }),
};

export function migrate(persisted: unknown, fromVersion: number): AnyState {
  let state = (persisted ?? {}) as AnyState;
  for (let v = fromVersion + 1; v <= STORE_VERSION; v++) {
    const step = migrations[v];
    if (step) state = step(state);
  }
  return state;
}
