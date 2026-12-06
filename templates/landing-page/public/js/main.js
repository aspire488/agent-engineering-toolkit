import { planPrice, formatMoney } from './pricing.mjs';

const toggle = document.querySelector('#billing');
const buttons = toggle.querySelectorAll('button');

function setPeriod(period) {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.period === period));
  for (const plan of document.querySelectorAll('[data-monthly]')) {
    const { perMonth, billed, saves } = planPrice(Number(plan.dataset.monthly), period);
    plan.querySelector('.amount').textContent = formatMoney(perMonth);
    plan.querySelector('.billing').textContent = perMonth === 0 ? 'Free forever' :
      period === 'yearly' ? `per seat / month, billed ${formatMoney(billed)} yearly (save ${formatMoney(saves)})` : 'per seat / month, billed monthly';
  }
}

for (const b of buttons) b.addEventListener('click', () => setPeriod(b.dataset.period));
toggle.hidden = false; // the toggle only makes sense with JS; without it prices show monthly
setPeriod('monthly');
