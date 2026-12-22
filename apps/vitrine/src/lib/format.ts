/** Formate un entier en francs CFA : 28000 → « 28 000 FCFA ». */
export function formatFCFA(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}
