export const YEARLY_DISCOUNT = 0.2;

// Price for a monthly list price (in whole currency units per seat) and billing period.
// Cents are integer-rounded to avoid float drift.
export function planPrice(monthly, period) {
  if (period !== 'monthly' && period !== 'yearly') throw new RangeError(`unknown period: ${period}`);
  const yearlyCents = Math.round(monthly * 100 * 12 * (1 - YEARLY_DISCOUNT));
  const perMonthCents = period === 'yearly' ? Math.round(yearlyCents / 12) : Math.round(monthly * 100);
  return {
    perMonth: perMonthCents / 100,
    billed: period === 'yearly' ? yearlyCents / 100 : perMonthCents / 100,
    saves: period === 'yearly' ? (monthly * 12 * 100 - yearlyCents) / 100 : 0,
  };
}

export const formatMoney = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
