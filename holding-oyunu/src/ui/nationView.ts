import { create } from 'zustand';

export type NationView = 'ulke' | 'savas' | 'kredi' | 'hak' | 'toplu' | 'defter';
/** Ülkeler sekmesinde açık bölüm; haberler gibi başka ekranlar da doğru bölümü açabilsin */
export const useNationView = create<{ view: NationView; show: (view: NationView) => void }>((set) => ({ view: 'ulke', show: (view) => set({ view }) }));
