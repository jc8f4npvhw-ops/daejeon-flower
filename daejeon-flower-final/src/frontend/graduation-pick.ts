export const graduationPick = {
  start: '2026-12-26',
  end: '2027-02-20',
  price: 1000,
};
export const graduationCardExamples = [
  '병현아 졸업 축하해! 그동안 고생 많았어!',
  '졸업 축하해! 너의 꿈을 항상 응원해!',
];

export type GraduationPickKind = 'included' | 'paid' | null;

export function graduationPickAvailable(now = Date.now()) {
  const date = new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return date >= graduationPick.start && date <= graduationPick.end;
}

export function graduationPickChoice(active: boolean, card: string, addPick: boolean): GraduationPickKind {
  if (!active) return null;
  if (!card.trim()) return 'included';
  return addPick ? 'paid' : null;
}

export function graduationPickLabel(kind: unknown) {
  if (kind === 'included') return '졸업 축하 픽 1개 · 무료 증정';
  if (kind === 'paid') return '졸업 축하 픽 1개 · 유료 추가';
  return '';
}
