import type { ChildProfile } from '@/domain/types';

/** Profilden içerik ilişkilendirme etiketleri üretir (kişiselleştirme için). */
export function relevanceTags(profile: ChildProfile | undefined): Set<string> {
  const tags = new Set<string>();
  if (!profile) return tags;
  profile.respiratorySupport.forEach((r) => tags.add(r));
  tags.add(profile.feedingRoute);
  if (profile.seizurePlan.hasSeizureHistory) tags.add('nobet');
  return tags;
}

export function isRelevant(relevantFor: string[] | undefined, tags: Set<string>): boolean {
  return !relevantFor || relevantFor.some((x) => tags.has(x));
}
