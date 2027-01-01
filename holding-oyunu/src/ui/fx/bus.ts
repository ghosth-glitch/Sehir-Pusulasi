import { create } from 'zustand';

export interface Party {
  id: number;
  kind: 'asama' | 'liste' | 'hedef';
  title: string;
  body: string;
  /** Art anahtarı ve yedek simge */
  art: string;
  icon: string;
}
interface FxStore {
  flash: { id: number; amount: number } | null;
  parties: Party[];
  cashFlash: (amount: number) => void;
  celebrate: (p: Omit<Party, 'id'>) => void;
  done: (id: number) => void;
  clear: () => void;
}

let seq = 0;

/** Görsel efekt kuyruğu: uçan para ve kutlamalar */
export const useFx = create<FxStore>((set) => ({
  flash: null,
  parties: [],
  cashFlash: (amount) => set({ flash: { id: ++seq, amount } }),
  celebrate: (p) => set((s) => ({ parties: [...s.parties, { ...p, id: ++seq }].slice(-4) })),
  done: (id) => set((s) => ({ parties: s.parties.filter((p) => p.id !== id) })),
  clear: () => set({ flash: null, parties: [] }),
}));
