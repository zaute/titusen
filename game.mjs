export function scoreRoll(dice) {
  const counts = Array(7).fill(0);
  for (const die of dice) counts[die]++;

  let points = 0;
  let used = 0;
  for (let face = 1; face <= 6; face++) {
    const count = counts[face];
    if (count >= 3) {
      const base = face === 1 ? 1000 : face * 100;
      points += base * 2 ** (count - 3);
      used += count;
    } else if (face === 1 || face === 5) {
      points += count * (face === 1 ? 100 : 50);
      used += count;
    }
  }

  if (dice.length === 6) {
    const straight = counts.slice(1).every((count) => count === 1);
    const threePairs = counts.slice(1).filter((count) => count === 2).length === 3;
    const specialPoints = straight ? 1500 : threePairs ? 1000 : 0;
    if (specialPoints >= points && specialPoints > 0) {
      return { points: specialPoints, used: 6 };
    }
  }
  return { points, used };
}

function randomRoll(count) {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
}

export function playTurn(strategy, entered, roll = randomRoll) {
  let total = 0;
  let remaining = 6;

  while (true) {
    const result = scoreRoll(roll(remaining));
    if (result.points === 0) return 0;

    total += result.points;
    remaining -= result.used;
    if (remaining === 0) remaining = 6;

    const choice = strategy[remaining];
    if (choice !== 'stop' && choice !== 'roll' &&
        !(Number.isFinite(choice) && choice >= 0)) {
      throw new Error(`Ugyldig strategi for ${remaining} ${remaining === 1 ? 'terning' : 'terninger'}.`);
    }
    if ((entered || total >= 1000) &&
        (choice === 'stop' || (typeof choice === 'number' && total >= choice))) {
      return total;
    }
  }
}

export function playGame(strategies, roll = randomRoll) {
  const scores = [0, 0];
  const entered = [false, false];
  let rounds = 0;
  do {
    for (let player = 0; player < 2; player++) {
      const points = playTurn(strategies[player], entered[player], roll);
      scores[player] += points;
      if (points >= 1000) entered[player] = true;
    }
    rounds++;
    if (rounds >= 100000 && scores[0] < 10000 && scores[1] < 10000) {
      throw new Error('En kamp tok for mange runder. Prøv lavere stoppgrenser.');
    }
  } while (scores[0] < 10000 && scores[1] < 10000);

  const winner = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
  return { scores, winner };
}

export function simulate(strategies, games, roll = randomRoll) {
  const wins = [0, 0];
  let draws = 0;
  for (let game = 0; game < games; game++) {
    const { winner } = playGame(strategies, roll);
    if (winner === null) draws++;
    else wins[winner]++;
  }
  return { wins, draws };
}
