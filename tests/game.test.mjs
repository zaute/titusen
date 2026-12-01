import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreRoll, playTurn, playGame, simulate } from '../game.mjs';

function rolls(...values) {
  let index = 0;
  return (count) => {
    assert.ok(index < values.length, 'Unexpected extra roll');
    const dice = values[index++];
    assert.equal(dice.length, count);
    return dice;
  };
}

test('scores singles, sets, straight and three pairs using the best combination', () => {
  assert.deepEqual(scoreRoll([1, 1, 1, 5, 2, 3]), { points: 1050, used: 4 });
  assert.deepEqual(scoreRoll([2, 2, 2, 2, 5, 1]), { points: 550, used: 6 });
  assert.deepEqual(scoreRoll([1, 2, 3, 4, 5, 6]), { points: 1500, used: 6 });
  assert.deepEqual(scoreRoll([2, 2, 3, 3, 4, 4]), { points: 1000, used: 6 });
  assert.deepEqual(scoreRoll([2, 3, 4, 6]), { points: 0, used: 0 });
  assert.deepEqual(scoreRoll([1, 1, 1, 1, 1, 1]), { points: 8000, used: 6 });
});

test('uses the threshold for remaining dice and loses the turn on a bust', () => {
  const strategy = [0, 1000, 1000, 1000, 1000, 500, 1000];
  assert.equal(playTurn(strategy, true, rolls([1, 2, 3, 4, 6, 6], [2, 3, 4, 6, 6])), 0);
  assert.equal(playTurn([0, 0, 0, 0, 0, 100, 0], true, rolls([1, 2, 3, 4, 6, 6])), 100);
});

test('entry requires 1000 points in a single turn', () => {
  const strategy = [0, 0, 0, 0, 0, 0, 0];
  assert.equal(playTurn(strategy, false, rolls([1, 2, 3, 4, 6, 6], [2, 3, 4, 6, 6])), 0);
  assert.equal(playTurn(strategy, false, rolls([1, 1, 1, 2, 3, 4])), 1000);
});

test('rolling all scoring dice restores six dice before applying the threshold', () => {
  const strategy = [0, 0, 0, 0, 0, 0, 2000];
  assert.equal(playTurn(strategy, true, rolls([1, 2, 3, 4, 5, 6], [1, 1, 1, 2, 3, 4])), 2500);
});

test('always stop banks points with one or two dice remaining', () => {
  const strategy = [0, 'stop', 'stop', 0, 0, 0, 0];
  assert.equal(playTurn(strategy, true, rolls([1, 1, 1, 1, 1, 2])), 4000);
  assert.equal(playTurn(strategy, true, rolls([1, 1, 1, 1, 2, 3])), 2000);
});

test('always roll continues with five or six dice, even above a normal threshold', () => {
  const strategy = [0, 'stop', 'stop', 0, 0, 'roll', 'roll'];
  assert.equal(playTurn(strategy, true, rolls([1, 2, 3, 4, 6, 6], [1, 1, 1, 2, 3])), 1100);
  assert.equal(playTurn(strategy, true, rolls([1, 2, 3, 4, 5, 6], [1, 1, 1, 1, 2, 3])), 3500);
});

test('always stop cannot override the 1000-point entry requirement', () => {
  const strategy = [0, 'stop', 'stop', 'stop', 'stop', 'stop', 'stop'];
  assert.equal(playTurn(strategy, false, rolls(
    [1, 1, 5, 5, 2, 3], [1, 1], [1, 1, 1, 2, 3, 4]
  )), 1500);
});

test('both players complete the same number of turns before deciding the winner', () => {
  const strategy = [0, 0, 0, 0, 0, 0, 0];
  const result = playGame([strategy, strategy], rolls(
    [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]
  ));
  assert.deepEqual(result, { scores: [16000, 16000], winner: null });
});

test('simulation aggregates wins and draws for the requested number of games', () => {
  const strategy = [0, 0, 0, 0, 0, 0, 0];
  const result = simulate([strategy, strategy], 2, rolls(
    [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]
  ));
  assert.deepEqual(result, { wins: [0, 0], draws: 2 });
});

test('reports an unfinished game rather than looping forever on impractical strategies', () => {
  const strategy = [0, 100000, 100000, 100000, 100000, 100000, 100000];
  assert.throws(
    () => playGame([strategy, strategy], () => [2, 2, 3, 3, 4, 6]),
    /for mange runder/i
  );
});
