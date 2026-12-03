import test from 'node:test';
import assert from 'node:assert/strict';
import { cycles, priorities } from '../docs/scenarios.js';
import { makeEdition } from '../docs/news.js';
import {
  newGame, opening, startDecisions, lockChoice, revealBudget, reviewCycle, advance, readyToAdvance, results, restore
} from '../docs/game.js';

test('every cycle offers the same four priorities with a story and consequence', () => {
  assert.equal(cycles.length, 4);
  assert.deepEqual(priorities.map(priority => priority.id), ['health', 'jobs', 'families', 'save']);
  for (const cycle of cycles) {
    assert.deepEqual(cycle.options.map(option => option.id), priorities.map(priority => priority.id));
    assert.ok(cycle.pastOption.tradeoffStory, cycle.pastOption.title);
    for (const option of cycle.options) {
      assert.ok(option.summary && option.story && option.tradeoff && option.tradeoffStory && option.cost > 0, option.title);
      assert.equal(option.impact.length, opening.scores.length);
    }
  }
});

test('a locked choice stays hidden from results until it is revealed', () => {
  const state = newGame(['Orchids', 'Hornbills']);
  assert.equal(revealBudget(state, 0), false);
  assert.equal(lockChoice(state, 0, 'health'), false);
  assert.equal(startDecisions(state), true);
  assert.equal(lockChoice(state, 0, 'unknown'), false);
  assert.equal(lockChoice(state, 0, 'community'), false);
  assert.equal(lockChoice(state, 0, 'health', '  See patients earlier.  '), true);
  assert.equal(lockChoice(state, 0, 'jobs'), false);
  assert.deepEqual(results(state.groups[0]), []);
  const reloaded = restore(JSON.stringify(state));
  assert.equal(reloaded.groups[0].history[0].reason, 'See patients earlier.');
  assert.equal(revealBudget(reloaded, 0), true);
  assert.equal(revealBudget(reloaded, 0), false);
  const [entry] = results(reloaded.groups[0]);
  assert.equal(entry.savings, 25);
  assert.equal(entry.change, -7);
  assert.deepEqual(entry.scores, [15, 9, 10, 11]);
  assert.equal(readyToAdvance(reloaded), false);
  assert.equal(advance(reloaded), false);
});

test('groups can move through four cycles together and restore the final comparison', () => {
  const state = newGame(['Orchids', 'Hornbills']);
  for (let index = 0; index < cycles.length; index++) {
    assert.equal(state.cycle, index);
    assert.equal(state.stage, 'scenario');
    assert.equal(startDecisions(state), true);
    assert.equal(lockChoice(state, 0, 'health'), true);
    assert.equal(lockChoice(state, 1, 'save'), true);
    assert.equal(revealBudget(state, 1), true);
    assert.equal(advance(state), false);
    assert.equal(revealBudget(state, 0), true);
    assert.equal(advance(state), false);
    assert.equal(reviewCycle(state), true);
    assert.equal(advance(state), true);
  }
  assert.equal(state.finished, true);
  assert.equal(state.stage, 'news');
  assert.deepEqual(restore(JSON.stringify(state)), state);
  assert.equal(advance(state), false);
  assert.equal(lockChoice(state, 0, 'jobs'), false);
  assert.equal(revealBudget(state, 0), false);
  assert.deepEqual(results(state.groups[0]).map(entry => entry.savings), [25, 22, 15, 13]);
  assert.deepEqual(results(state.groups[1]).map(entry => entry.savings), [45, 58, 71, 82]);
  assert.deepEqual(results(state.groups[1], 1).map(entry => entry.savings), [45, 58]);
});

test('all 256 four-cycle paths reconcile and stay affordable', () => {
  let paths = 0;
  const observed = new Map();
  function visit(history, expected) {
    if (history.length === cycles.length) {
      const ledger = results({ history });
      assert.deepEqual(ledger.map(entry => entry.savings), expected);
      for (const story of makeEdition(ledger.at(-1))) {
        if (!observed.has(story.name)) observed.set(story.name, new Set());
        observed.get(story.name).add(story.tier);
      }
      paths++;
      return;
    }
    const cycle = cycles[history.length];
    const start = expected.at(-1) ?? opening.savings;
    for (const option of cycle.options) {
      const end = start + cycle.revenue - cycle.services - option.cost;
      assert.ok(end >= 0);
      visit([...history, { policy: option.id, revealed: true }], [...expected, end]);
    }
  }
  visit([], []);
  assert.equal(paths, 256);
  assert.equal(observed.size, 5);
  for (const [name, tiers] of observed) assert.equal(tiers.size, 3, name);
});

test('invalid saves cannot skip an unrevealed cycle or add an unknown policy', () => {
  const state = newGame(['  ', 'Hornbills']);
  assert.equal(state.groups[0].name, 'Group 1');
  assert.equal(restore('bad JSON'), null);
  state.groups[0].history.push({ policy: 'unknown', reason: '', revealed: false });
  assert.equal(restore(JSON.stringify(state)), null);
  state.groups[0].history[0].policy = 'jobs';
  state.groups[1].history.push({ policy: 'jobs', reason: '', revealed: true });
  state.cycle = 1;
  assert.equal(restore(JSON.stringify(state)), null);
});

test('previous decisions are retained, including a locked broad support choice', () => {
  const state = newGame(['Orchids', 'Hornbills']);
  delete state.stage;
  state.groups[0].history.push({ policy: 'community', revealed: false, reason: '' });
  const restored = restore(JSON.stringify(state));
  assert.equal(restored.stage, 'turns');
  assert.equal(revealBudget(restored, 0), true);
  assert.equal(results(restored.groups[0])[0].savings, 26);
});

test('low reserves and family scores affect separate articles', () => {
  const edition = makeEdition({ savings: 8, scores: [24, 19, 8, 13] });
  assert.equal(edition.length, 5);
  assert.equal(edition[0].name, 'Reserves');
  assert.match(edition[0].lead, /loan from other countries/);
  assert.match(edition[1].headline, /Birth rate falls/);
  assert.equal(edition.find(story => story.name === 'Jobs').tier, 2);
  assert.equal(edition.find(story => story.name === 'Community').tier, 1);
});
