import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allowance, moneyIn, mustPay, prices, surprise, newGame, startPlan, lockPlan, paySurprise,
  lockCut, nextRound, finishGame, budgetHistory, budgetRules, pastSavings, planCost,
  restore, roundCount, yearsFor, yearsPerRound, wellbeingTier
} from '../docs/game.js';
import { rounds, roundStories } from '../docs/scenarios.js';
import { makeEdition } from '../docs/news.js';

const selection = (levels, line = ['clinic appointments', 'household help', 'the queues are long']) => ({ levels, line });

const choose = (state, levels) => {
  assert.equal(startPlan(state), true);
  assert.equal(lockPlan(state, selection(levels)), true);
};

const review = state => {
  assert.equal(state.stage, 'story');
  state.stage = 'review';
};

const reachThirdRound = levels => {
  const state = newGame();
  for (let i = 0; i < surprise.round; i++) {
    choose(state, levels);
    review(state);
    assert.equal(nextRound(state), true);
  }
  return state;
};

test('five four-year rounds span twenty years without group setup', () => {
  assert.deepEqual(newGame(), { rounds: [{ plan: null, cut: null }], stage: 'scenario' });
  assert.equal(roundCount, 5);
  assert.equal(rounds.length, roundCount);
  assert.equal(roundCount * yearsPerRound, 20);
  assert.deepEqual(rounds.map((_, index) => yearsFor(index)),
    ['Years 1–4', 'Years 5–8', 'Years 9–12', 'Years 13–16', 'Years 17–20']);
  assert.match(rounds.at(-1).title, /hot afternoons/);
});

test('only 17 allocations fit within ten coins', () => {
  assert.equal(moneyIn - mustPay, allowance);
  assert.equal(allowance, 10);
  assert.deepEqual(prices, [0, 3, 6]);
  let valid = 0;
  for (const a of prices.keys()) for (const b of prices.keys()) for (const c of prices.keys()) {
    const state = newGame();
    assert.equal(startPlan(state), true);
    const levels = [a, b, c];
    const locked = lockPlan(state, selection(levels));
    assert.equal(locked, planCost(levels) <= allowance);
    if (locked) valid++;
  }
  assert.equal(valid, 17);
  assert.equal(planCost([2, 2, 2]), 18);
  assert.equal(planCost([1, 1, 1]), 9);
});

test('a student must explain the trade-off, then sees the story without waiting', () => {
  const state = newGame();
  assert.equal(lockPlan(state, selection([2, 0, 0])), false);
  assert.equal(startPlan(state), true);
  assert.equal(lockPlan(state, selection([2, 0, 0], ['clinics', ' ', 'queues'])), false);
  assert.equal(lockPlan(state, selection([2, 1, 0])), true);
  assert.equal(state.stage, 'story');
  assert.equal(lockPlan(state, selection([0, 0, 0])), false);
  const restored = restore(JSON.stringify(state));
  assert.deepEqual(budgetHistory(restored)[0].final.levels, [2, 1, 0]);
});

test('the repair bill uses savings first and a short, over-budget student must cut the plan', () => {
  let state = reachThirdRound([2, 1, 0]);
  assert.equal(pastSavings(state), 2);
  choose(state, [2, 1, 0]);
  assert.equal(state.stage, 'shock');
  assert.equal(budgetRules(state).limit, 8);
  assert.equal(paySurprise(state), true);
  assert.equal(state.stage, 'adjust');
  state = restore(JSON.stringify(state));
  assert.equal(lockCut(state, selection([2, 1, 0])), false);
  assert.equal(lockCut(state, selection([0, 2, 0])), false);
  assert.equal(lockCut(state, selection([1, 1, 0])), true);
  assert.equal(state.stage, 'story');
  const result = budgetHistory(state).at(-1);
  assert.deepEqual([result.fromSavings, result.fromAllowance, result.spent, result.savings], [2, 2, 6, 2]);
  assert.deepEqual(state.rounds[2].plan.levels, [2, 1, 0]);
  assert.deepEqual(result.final.levels, [1, 1, 0]);
});

test('repair costs can be met with savings or unspent coins without cutting help', () => {
  for (const [levels, expected] of [[[1, 1, 1], 2], [[0, 0, 2], 8]]) {
    const state = reachThirdRound(levels);
    choose(state, [2, 0, 0]);
    assert.equal(paySurprise(state), true);
    assert.equal(state.stage, 'story');
    assert.equal(budgetHistory(state).at(-1).savings, expected);
  }
});

test('all affordable choices trigger two short stories in all five scenarios', () => {
  for (const [index, round] of rounds.entries()) {
    for (const a of prices.keys()) for (const b of prices.keys()) for (const c of prices.keys()) {
      const levels = [a, b, c];
      if (planCost(levels) > allowance) continue;
      const { helps, waits } = roundStories(round, levels, index);
      assert.ok(helps.length > 30 && waits.length > 30);
      assert.notEqual(helps, waits);
      assert.doesNotMatch(helps + waits, /your group|the budget pays/i);
    }
  }
  assert.match(roundStories(rounds.at(-1), [0, 2, 1], 4).helps, /Uncle Bala/);
});

test('the newspaper requires the fifth scenario and includes the final budget', () => {
  const state = newGame();
  for (let index = 0; index < roundCount; index++) {
    choose(state, index === 4 ? [0, 2, 1] : [2, 0, 0]);
    if (index === surprise.round) assert.equal(paySurprise(state), true);
    review(state);
    if (index < roundCount - 1) {
      assert.equal(finishGame(state), false);
      assert.equal(nextRound(state), true);
    }
  }
  assert.equal(nextRound(state), false);
  assert.equal(finishGame(state), true);
  const history = budgetHistory(restore(JSON.stringify(state)));
  assert.equal(history.length, 5);
  const result = history.at(-1);
  assert.equal(result.savings, 13);
  assert.deepEqual(result.final.levels, [0, 2, 1]);
  const edition = makeEdition(result);
  assert.equal(edition.length, 4);
  assert.equal(edition.find(item => item.name === 'Families').label, 'Struggling');
  assert.equal(edition.find(item => item.name === 'Health').label, 'Doing well');
  assert.doesNotMatch(JSON.stringify(edition), /birth rate|points|community/i);
  assert.deepEqual([7, 8, 13, 14].map(wellbeingTier), [0, 1, 1, 2]);
});

test('invalid or older group saves cannot skip a decision', () => {
  const state = newGame();
  assert.equal(restore('bad JSON'), null);
  state.stage = 'story';
  assert.equal(restore(JSON.stringify(state)), null);
  state.rounds[0].plan = selection([2, 2, 0]);
  assert.equal(restore(JSON.stringify(state)), null);
  assert.equal(restore(JSON.stringify({ groups: ['Sunbirds', 'Otters'], rounds: [{ plans: [], cuts: [] }], stage: 'scenario' })), null);
});
