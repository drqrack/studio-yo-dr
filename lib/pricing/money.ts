/**
 * Money in yo Dr. is always stored and passed around as INTEGER pesewas.
 * GH₵ 1 = 100 pesewas. Never use floats for money.
 */

export const PESEWAS_PER_CEDI = 100;

/** Format pesewas as "GH₵ 350" (or "GH₵ 315.50" when there are pesewas). */
export function formatGHS(pesewas: number): string {
  const cedis = pesewas / PESEWAS_PER_CEDI;
  const hasFraction = pesewas % PESEWAS_PER_CEDI !== 0;
  const amount = cedis.toLocaleString("en-GH", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `GH₵ ${amount}`;
}

/** Round half-up to whole pesewas — the canonical rounding for all pricing. */
export function roundPesewas(value: number): number {
  return Math.round(value);
}

export function cedisToPesewas(cedis: number): number {
  return roundPesewas(cedis * PESEWAS_PER_CEDI);
}
