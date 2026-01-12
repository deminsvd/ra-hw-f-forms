// Перевод даты для отображения в таблице:
export function formatRuDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}.${m}.${y}`;
}

export function roundKm(x: number): number {
  return Math.round(x * 10) / 10;
}
