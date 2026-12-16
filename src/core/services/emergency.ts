/**
 * 112 arama ve acil durum SMS'i.
 */
import * as Linking from 'expo-linking';
import * as SMS from 'expo-sms';
import { Alert, Platform } from 'react-native';

import type { ChildProfile } from '@/domain/types';
import { ageInMonths } from '@/domain/earlyWarning';

export const EMERGENCY_NUMBER = '112';

export async function callNumber(phone: string) {
  const url = `tel:${phone.replace(/\s/g, '')}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Arama başlatılamadı', `Lütfen ${phone} numarasını elle arayın.`);
  }
}

export function call112() {
  return callNumber(EMERGENCY_NUMBER);
}

export function ageText(birthDate?: string): string {
  const months = ageInMonths(birthDate);
  if (months === undefined) return '';
  if (months < 24) return `${months} aylık`;
  return `${Math.floor(months / 12)} yaşında`;
}

/** 112 görevlisine okunacak / SMS ile gönderilecek kısa acil özet */
export function emergencySummary(p: ChildProfile | undefined): string {
  if (!p) return 'Profil bilgisi girilmemiş.';
  const rs = p.respiratorySupport;
  const lines = [
    `${p.name}, ${ageText(p.birthDate)}${p.weightKg ? `, ${p.weightKg} kg` : ''}`,
    p.diagnosis ? `Tanı: ${p.diagnosis}` : '',
    `Trakeostomi: ${rs.includes('trakeostomi') ? `VAR${p.trachSize ? ` (${p.trachSize})` : ''}` : 'yok'}`,
    `Ventilatör: ${rs.includes('homevent') ? 'BAĞIMLI' : rs.includes('bipap') || rs.includes('cpap') ? 'gece BiPAP/CPAP' : 'yok'}`,
    `Oksijen: ${rs.includes('oksijen') ? `VAR${p.oxygenFlowLpm ? ` ${p.oxygenFlowLpm} L/dk` : ''}` : 'yok'}`,
    `Beslenme: ${p.feedingRoute.toUpperCase()}`,
    `Nöbet öyküsü: ${p.seizurePlan.hasSeizureHistory ? 'VAR' : 'yok'}`,
    p.allergies.length ? `Alerji: ${p.allergies.join(', ')}` : 'Bilinen alerji yok',
    p.address ? `Adres: ${p.address}` : '',
    p.parentPhone ? `Ebeveyn tel: ${p.parentPhone}` : '',
  ];
  return lines.filter(Boolean).join('\n');
}

export async function sendEmergencySms(recipients: string[], profile: ChildProfile | undefined) {
  const body = `ACİL: ${profile?.name ?? 'Çocuğum'} için acil durum yaşıyoruz, 112 arandı. Lütfen hemen ulaşın.\n\n${emergencySummary(profile)}`;
  if (Platform.OS === 'web' || !(await SMS.isAvailableAsync())) {
    Alert.alert('SMS gönderilemiyor', 'Bu cihazda SMS gönderimi desteklenmiyor.');
    return false;
  }
  const res = await SMS.sendSMSAsync(recipients, body);
  return res.result === 'sent' || res.result === 'unknown';
}
