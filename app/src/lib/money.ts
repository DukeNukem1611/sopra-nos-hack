export function inr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
