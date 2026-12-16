/**
 * Tele-izlem sunucu arayüzü.
 *
 * Uygulama çevrimdışı önceliklidir: mesajlar, belirti formları ve izlem
 * kayıtları önce cihaza yazılır, `TeleClient` aracılığıyla sunucuya
 * gönderilir. Sunucu henüz yokken `LocalTeleClient` kullanılır.
 *
 * Gerçek sunucu bağlandığında:
 *  - `EXPO_PUBLIC_API_URL` ortam değişkenini tanımlayın,
 *  - `HttpTeleClient` içindeki uç noktaları backend sözleşmesine göre doldurun,
 *  - Kimlik doğrulama için hastaneden verilen eşleştirme kodunu kullanın,
 *  - Sağlık verisi olduğundan KVKK kapsamında yurt içi barındırma, uçtan uca
 *    TLS ve erişim kaydı (audit log) zorunludur.
 */
import type { Message, VitalLog } from '@/domain/types';

export interface SymptomReport {
  at: string;
  answers: Record<string, string | number | boolean>;
  warningLevel?: string;
}

export interface TeleClient {
  readonly connected: boolean;
  sendMessages(messages: Message[]): Promise<string[]>;
  fetchMessages(since?: string): Promise<Pick<Message, 'text' | 'at'>[]>;
  sendVitals(vitals: VitalLog[]): Promise<void>;
  sendSymptomReport(report: SymptomReport): Promise<void>;
}

class LocalTeleClient implements TeleClient {
  readonly connected = false;
  async sendMessages(): Promise<string[]> {
    return []; // Sunucu yok: mesajlar kuyrukta bekler
  }
  async fetchMessages() {
    return [];
  }
  async sendVitals() {}
  async sendSymptomReport() {}
}

class HttpTeleClient implements TeleClient {
  readonly connected = true;
  constructor(private baseUrl: string, private token?: string) {}

  private async req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return (await res.json()) as T;
  }

  async sendMessages(messages: Message[]) {
    const r = await this.req<{ accepted: string[] }>('/v1/messages', { method: 'POST', body: JSON.stringify({ messages }) });
    return r.accepted;
  }
  async fetchMessages(since?: string) {
    return this.req<Pick<Message, 'text' | 'at'>[]>(`/v1/messages${since ? `?since=${encodeURIComponent(since)}` : ''}`);
  }
  async sendVitals(vitals: VitalLog[]) {
    await this.req('/v1/vitals', { method: 'POST', body: JSON.stringify({ vitals }) });
  }
  async sendSymptomReport(report: SymptomReport) {
    await this.req('/v1/symptom-reports', { method: 'POST', body: JSON.stringify(report) });
  }
}

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export const teleClient: TeleClient = API_URL ? new HttpTeleClient(API_URL) : new LocalTeleClient();
