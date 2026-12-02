import { simulate } from './game.mjs';

const defaults = [
  [300, 450, 600, 700, 850, 1000],
  [500, 650, 800, 900, 1100, 1200],
];

for (let player = 0; player < 2; player++) {
  const container = document.getElementById(`thresholds-${player + 1}`);
  for (let dice = 1; dice <= 6; dice++) {
    const row = document.createElement('div');
    row.className = 'threshold-row';
    const description = document.createElement('span');
    description.textContent = `${dice} ${dice === 1 ? 'terning' : 'terninger'} igjen`;
    const choice = document.createElement('select');
    choice.name = `player-${player + 1}-choice-${dice}`;
    choice.setAttribute('aria-label', `Spiller ${player + 1}, strategi med ${dice} ${dice === 1 ? 'terning' : 'terninger'} igjen`);
    for (const [value, label] of [['threshold', 'Poenggrense'], ['stop', 'Stopp alltid'], ['roll', 'Kast alltid']]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      choice.append(option);
    }
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.max = '100000';
    input.step = '50';
    input.required = true;
    input.value = defaults[player][dice - 1];
    input.name = `player-${player + 1}-dice-${dice}`;
    input.setAttribute('aria-label', `Spiller ${player + 1}, poenggrense med ${dice} ${dice === 1 ? 'terning' : 'terninger'} igjen`);
    choice.addEventListener('change', () => {
      input.disabled = choice.value !== 'threshold';
      input.hidden = input.disabled;
    });
    row.append(description, choice, input);
    container.append(row);
  }
}

const form = document.getElementById('simulation-form');
const button = document.getElementById('run');
const status = document.getElementById('status');
const results = document.getElementById('results');
const formatNumber = new Intl.NumberFormat('nb-NO');
const formatPercent = new Intl.NumberFormat('nb-NO', { style: 'percent', maximumFractionDigits: 1 });
const formatCount = (count, singular, plural) =>
  `${formatNumber.format(count)} ${count === 1 ? singular : plural}`;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const games = document.getElementById('games').valueAsNumber;
  const strategies = [1, 2].map((player) => [
    0,
    ...Array.from({ length: 6 }, (_, index) => {
      const dice = index + 1;
      const choice = form.elements.namedItem(`player-${player}-choice-${dice}`).value;
      return choice === 'threshold'
        ? form.elements.namedItem(`player-${player}-dice-${dice}`).valueAsNumber
        : choice;
    }),
  ]);
  const totals = { wins: [0, 0], draws: 0 };
  let completed = 0;
  button.disabled = true;
  results.hidden = true;

  try {
    while (completed < games) {
      status.textContent = `Simulerer ${formatNumber.format(completed)} av ${formatCount(games, 'kamp', 'kamper')} …`;
      await new Promise((resolve) => setTimeout(resolve, 0));
      const batchSize = Math.min(25, games - completed);
      const batch = simulate(strategies, batchSize);
      totals.wins[0] += batch.wins[0];
      totals.wins[1] += batch.wins[1];
      totals.draws += batch.draws;
      completed += batchSize;
    }

    for (let player = 0; player < 2; player++) {
      document.getElementById(`wins-${player + 1}`).textContent = formatPercent.format(totals.wins[player] / games);
      document.getElementById(`count-${player + 1}`).textContent = formatCount(totals.wins[player], 'seier', 'seire');
    }
    document.getElementById('draws').textContent = formatPercent.format(totals.draws / games);
    document.getElementById('draw-count').textContent = formatCount(totals.draws, 'kamp', 'kamper');
    status.textContent = `${formatCount(games, 'kamp', 'kamper')} simulert.`;
    results.hidden = false;
  } catch (error) {
    console.error(error);
    status.textContent = error instanceof Error ? error.message : 'Simuleringen feilet. Se konsollen for detaljer.';
  } finally {
    button.disabled = false;
  }
});
