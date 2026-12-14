import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allowance, moneyIn, mustPay, prices, surprise, newGame, startPlan, lockPlan, paySurprise,
  lockCut, nextRound, finishGame, budgetHistory, budgetRules, pastSavings, planCost,
  restore, roundCount, yearsFor, yearsPerRound, wellbeingTier, storageKey, previousStorageKey
} from '../docs/game.js';
import { rounds, resolveRound } from '../docs/scenarios.js';
import { resultCards, followUpCards } from '../docs/outcomes.js';
import { makeEdition } from '../docs/news.js';

const selection = (levels, line) => (line ? { levels, line } : { levels });
const allPlans = [];
for (const health of prices.keys()) for (const jobs of prices.keys()) for (const families of prices.keys()) {
  const levels = [health, jobs, families];
  if (planCost(levels) <= allowance) allPlans.push(levels);
}

const changeByLevel = [
  [[-3, 1, 3], [-3, 0, 3], [-3, 1, 2]],
  [[-2, 1, 2], [-2, 0, 3], [-2, 1, 3]],
  [[-3, 1, 3], [-3, 0, 2], [-3, 2, 3]],
  [[-4, 1, 4]],
  [[-3, 0, 3], [-3, 2, 3], [-3, 1, 3]]
];
const linkedChanges = {
  '0,0': [-4, -4], '0,1': [-3, -1], '0,2': [-2, 2], '1,0': [-2, -3],
  '1,1': [1, 1], '1,2': [2, 3], '2,0': [-1, -2], '2,1': [3, 2], '2,2': [4, 3]
};
const directions = delta => delta > 0 ? 'Improves' : delta < 0 ? 'Worsens' : 'Holds steady';
const wordCount = text => text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

function choose(state, levels) {
  assert.equal(startPlan(state), true);
  assert.equal(lockPlan(state, selection(levels)), true);
}

function review(state) {
  assert.equal(state.stage, 'story');
  state.stage = 'review';
}

function gameAt(target, earlierLevels = [0, 2, 0]) {
  const state = newGame();
  for (let index = 0; index < target; index++) {
    choose(state, earlierLevels);
    if (index === surprise.round) {
      assert.equal(paySurprise(state), true);
      assert.equal(state.stage, 'story');
    }
    review(state);
    assert.equal(nextRound(state), true);
  }
  return state;
}

function expectedChanges(index, levels) {
  const base = changeByLevel[index].map((row, need) => row[levels[need]]);
  return index === 3 ? [...base, ...linkedChanges[levels.slice(1).join(',')]] : base;
}

function assertRevealedResults(state, levels) {
  const history = budgetHistory(state);
  const entry = history.at(-1);
  const baseline = history.at(-2)?.scores ?? [10, 10, 10];
  const changes = expectedChanges(entry.index, levels);
  assert.deepEqual(entry.final.levels, levels);
  assert.equal(entry.outcomes.length, 3);
  assert.deepEqual(entry.outcomes.map(outcome => outcome.delta), changes);
  assert.deepEqual(entry.scores, baseline.map((score, i) => score + changes[i]));
  assert.equal(entry.spent, planCost(levels));
  assert.equal(entry.savings, entry.limit - entry.spent);

  const cards = [...resultCards(entry).matchAll(/<article[^>]*>([\s\S]+?)<\/article>/g)];
  const followups = followUpCards(entry);
  assert.equal(cards.length, 3);
  assert.equal([...followups.matchAll(/<li\b/g)].length, 3);
  for (const [i, outcome] of entry.outcomes.entries()) {
    const [markup, card] = cards[i];
    assert.ok(markup.includes(`data-need="${['health', 'jobs', 'families'][i]}"`));
    assert.ok(card.includes(rounds[entry.index].cast[i].name));
    assert.ok(card.includes(`${prices[levels[i]]} coins`));
    assert.ok(card.includes(`<strong>${directions(changes[i])}</strong>`));
    for (const field of ['government', 'person', 'sacrifice', 'reason']) {
      assert.ok(card.includes(outcome[field]) && outcome[field].length > 0);
      assert.ok(outcome[field].split(/(?<=[.!?])\s+/).every(sentence => wordCount(sentence) < 20));
    }
    assert.ok(wordCount(card.replace(/<[^>]*>/g, ' ')) <= 40, card);
    assert.ok(followups.includes(outcome.later));
    assert.ok(outcome.later.split(/(?<=[.!?])\s+/).every(sentence => wordCount(sentence) < 20));
  }
  return entry;
}

test('five four-year rounds span twenty years and start with one player', () => {
  assert.deepEqual(newGame(), { rounds: [{ plan: null, cut: null }], stage: 'scenario' });
  assert.equal(roundCount, 5);
  assert.equal(rounds.length, roundCount);
  assert.equal(roundCount * yearsPerRound, 20);
  assert.deepEqual(rounds.map((_, index) => yearsFor(index)),
    ['Years 1–4', 'Years 5–8', 'Years 9–12', 'Years 13–16', 'Years 17–20']);
  for (const { cast } of rounds) {
    assert.equal(cast.length, 3);
    assert.equal(new Set(cast.map(({ name }) => name)).size, 3);
    for (const person of cast) assert.ok(person.problem.includes(person.name) || person.problem.includes(person.name.replace('’s son', '')));
  }
});

test('exactly 17 allocations are affordable and no typing is required', () => {
  assert.equal(moneyIn - mustPay, allowance);
  assert.deepEqual(prices, [0, 3, 6]);
  assert.equal(allPlans.length, 17);
  assert.equal(planCost([2, 2, 2]), 18);
  const state = newGame();
  assert.equal(lockPlan(state, selection([2, 0, 0])), false);
  assert.equal(startPlan(state), true);
  assert.equal(lockPlan(state, selection([2, 0, 0], ['clinics', ' ', 'queues'])), false);
  assert.equal(lockPlan(state, selection([2, 2, 0])), false);
  assert.equal(lockPlan(state, selection([2, 1, 0])), true);
  assert.equal(state.stage, 'story');
});

test('85 base-budget round allocations render three short results, the approved scores and matching follow-ups', () => {
  let verified = 0;
  for (const index of rounds.keys()) {
    for (const levels of allPlans) {
      const state = gameAt(index);
      choose(state, levels);
      if (index === surprise.round) assert.equal(paySurprise(state), true);
      assert.equal(state.stage, 'story');
      const entry = assertRevealedResults(state, levels);
      const originalFollowups = followUpCards(entry);
      if (index < roundCount - 1) {
        review(state);
        assert.equal(nextRound(state), true);
        const next = restore(JSON.stringify(state));
        assert.equal(followUpCards(budgetHistory(next, index).at(-1)), originalFollowups);
      }
      verified++;
    }
  }
  assert.equal(verified, 85);
});

test('every legal repair cut at the reachable shortfall resolves the revised choice and survives reload', () => {
  let verifiedCuts = 0;
  let affordablePlans = 0;
  for (const initial of allPlans) {
    const state = gameAt(surprise.round, [2, 1, 0]);
    assert.equal(pastSavings(state), 2);
    choose(state, initial);
    assert.equal(state.stage, 'shock');
    assert.deepEqual(budgetRules(state), { fromSavings: 2, fromAllowance: 2, limit: 8 });
    assert.equal(paySurprise(state), true);
    if (planCost(initial) <= 8) {
      assert.equal(state.stage, 'story');
      assertRevealedResults(state, initial);
      affordablePlans++;
      continue;
    }
    assert.equal(state.stage, 'adjust');
    assert.equal(lockCut(state, selection(initial)), false);
    for (const revised of allPlans) {
      const adjustments = restore(JSON.stringify(state));
      const allowed = planCost(revised) <= 8 && revised.every((level, i) => level <= initial[i]);
      assert.equal(lockCut(adjustments, selection(revised)), allowed);
      if (!allowed) continue;
      const fresh = restore(JSON.stringify(adjustments));
      const result = assertRevealedResults(fresh, revised);
      assert.deepEqual(result.initial.levels, initial);
      assert.equal(result.fromAllowance, 2);
      assert.ok(result.savings >= 0);
      verifiedCuts++;
    }
  }
  assert.equal(affordablePlans, 10);
  assert.equal(verifiedCuts, 37);
});

test('the AI cases cover losing the job, blocked training and each level of combined support', () => {
  const facts = [
    [[0, 0, 0], /loses her job/, /swimming lessons/, /looking for work/],
    [[0, 0, 1], /cannot afford the course/, /one pickup covered/, /reduced shifts/],
    [[0, 0, 2], /cannot afford training/, /three afternoons/, /offered/],
    [[0, 1, 0], /Pickup blocks class/, /every pickup/, /practises at home/],
    [[0, 1, 1], /short course.*keeps her job/, /class-day care/, /keeps her job/],
    [[0, 1, 2], /learns new tasks.*keeps her job/, /three covered pickups/, /regular hours/],
    [[0, 2, 0], /Pickup blocks class.*shift goes/, /each pickup/, /yet to attend/],
    [[0, 2, 1], /longer training.*keeps her usual shifts/, /class-day care/, /difficult customer cases/]
  ];
  for (const [levels, job, home, later] of facts) {
    const [, jobs, families] = resolveRound(3, levels);
    assert.match(jobs.person, job);
    assert.match(families.person + ' ' + families.sacrifice, home);
    assert.match(jobs.later, later);
  }
});

test('only the disclosed one-sided AI allocation is dominated when savings are part of the outcome', () => {
  for (const index of rounds.keys()) {
    const scoredPlans = allPlans.map(levels => ({
      levels,
      results: [-planCost(levels), ...expectedChanges(index, levels)]
    }));
    const dominated = scoredPlans.filter(({ results }) => scoredPlans.some(other =>
      other.results.every((value, i) => value >= results[i]) &&
      other.results.some((value, i) => value > results[i])));
    assert.deepEqual(dominated.map(plan => plan.levels), index === 3 ? [[0, 2, 0], [1, 2, 0]] : []);
  }
});

test('the Year 20 newspaper uses actual choices, follow-ups and the real repair split', () => {
  const state = gameAt(2, [2, 1, 0]);
  choose(state, [2, 1, 0]);
  assert.equal(paySurprise(state), true);
  assert.equal(lockCut(state, selection([1, 1, 0])), true);
  review(state);
  assert.equal(finishGame(state), false);
  assert.equal(nextRound(state), true);
  choose(state, [0, 2, 1]);
  review(state);
  assert.equal(nextRound(state), true);
  choose(state, [1, 1, 1]);
  review(state);
  assert.equal(finishGame(state), true);
  const history = budgetHistory(restore(JSON.stringify(state)));
  const edition = makeEdition(history);
  assert.equal(edition.length, 4);
  const jobs = edition.find(item => item.name === 'Jobs');
  assert.equal(jobs.label, '18 coins');
  assert.match(jobs.detail, /Childcare and longer courses/);
  assert.match(jobs.finalReport, /long shifts/);
  assert.doesNotMatch(JSON.stringify(edition), /Adam|Mum|Aisha|Fei|Ravi|Uncle|Aunty|Mira|Grandpa/);
  const savings = edition.find(item => item.name === 'Reserves');
  assert.match(savings.lead, /2 coins from reserves and 2 coins from that round’s budget/);
  assert.match(savings.detail, /cut planned spending on health/);
  assert.doesNotMatch(JSON.stringify(edition), /birth rate|loan from other countries/i);
  assert.deepEqual([7, 8, 13, 14].map(wellbeingTier), [0, 1, 1, 2]);
});

test('an earlier solo save keeps its stage, spending and cuts when restored under the new scores', () => {
  assert.notEqual(storageKey, previousStorageKey);
  const oldSave = {
    stage: 'budget',
    rounds: [
      { plan: selection([2, 1, 0], ["clinics", "extra help with bills", "queues are long"]), cut: null },
      { plan: selection([0, 2, 1]), cut: null },
      { plan: selection([1, 1, 1]), cut: selection([1, 1, 0]) }
    ]
  };
  const restored = restore(JSON.stringify(oldSave));
  assert.deepEqual(restored, oldSave);
  const ledger = budgetHistory(restored);
  assert.deepEqual(ledger.map(entry => entry.savings), [1, 2, 2]);
  assert.deepEqual(ledger[2].final.levels, [1, 1, 0]);
  assert.deepEqual(ledger[2].scores, [12, 13, 5]);
  assert.equal(restore('bad JSON'), null);
  assert.equal(restore(JSON.stringify({ stage: 'story', rounds: [{ plan: null, cut: null }] })), null);
  assert.equal(restore(JSON.stringify({ stage: 'scenario', rounds: [{ plans: [], cuts: [] }] })), null);
});

test('the paper reports national effects for every affordable budget, without naming the cast', () => {
  for (const levels of allPlans) {
    const state = newGame();
    for (let n=0; n<5; n++) {
      choose(state, levels);
      if(n===2) {
        paySurprise(state);
        if(state.stage==='adjust') assert.ok(lockCut(state, selection([0,0,0])));
      }
      review(state);
      if(n<4) nextRound(state);
    }
    const ledger = budgetHistory(state);
    const paper = makeEdition(ledger);
    const copy = JSON.stringify(paper);
    for(const round of rounds) for(const actor of round.cast) assert.ok(!copy.includes(actor.name), actor.name);
    for(const [i,name] of ['Health','Jobs','Families'].entries()) {
      const story = paper.find(item=>item.name===name);
      assert.equal(story.tier,wellbeingTier(ledger.at(-1).scores[i]));
      assert.equal(story.label, ledger.reduce((sum,r)=>sum+prices[r.final.levels[i]],0)+' coins');
      assert.ok(story.finalReport && story.detail && story.headline);
    }
  }
});

test('saved coins pay only for spending above the new allowance and survive reload', () => {
  const state = gameAt(1);
  assert.equal(pastSavings(state), 4);
  startPlan(state);
  assert.equal(lockPlan(state,selection([2,2,1])),false);
  assert.ok(lockPlan(state,selection([2,2,0])));
  const entry = budgetHistory(restore(JSON.stringify(state))).at(-1);
  assert.deepEqual([entry.spent, entry.drawn, entry.kept, entry.savings],[12,2,0,2]);
});

test('all reachable balances, higher spending plans and repair cuts reconcile', () => {
  const plans = [];
  for (const a of prices.keys()) for (const b of prices.keys()) for (const c of prices.keys()) plans.push([a,b,c]);
  let states = new Map([[0,newGame()]]);
  let count=0, cuts=0;
  for(let round=0;round<5;round++){
    const next = new Map();
    for (const [balance, saved] of states) for (const plan of plans) {
      const state = structuredClone(saved);
      startPlan(state);
      const cost = planCost(plan);
      const available = balance + 10;
      assert.equal(lockPlan(state,selection(plan)),cost<=available);
      if(cost>available) continue;
      count++;
      const after = available - (round===2 ? 4 : 0);
      if(round===2) paySurprise(state);
      assert.equal(state.stage,cost>after?'adjust':'story');
      for(const revised of cost>after ? plans : [plan]){
        const trial = restore(JSON.stringify(state));
        assert.ok(trial);
        if(cost>after){
          const legal=planCost(revised)<=after && revised.every((x,i)=>x<=plan[i]);
          assert.equal(lockCut(trial,selection(revised)),legal);
          if(!legal)continue;
          cuts++;
        }
        const entry=assertRevealedResults(restore(JSON.stringify(trial)),revised);
        assert.equal(entry.savings,after-planCost(revised));
        assert.equal(entry.savings,balance-entry.fromSavings-entry.drawn+entry.kept);
        assert.ok(entry.drawn>=0 && entry.kept>=0 && entry.drawn*entry.kept===0);
        if(round===4) assert.equal(makeEdition(budgetHistory(trial)).length,4);
        else if(!next.has(entry.savings)){review(trial);nextRound(trial);next.set(entry.savings,trial);}
      }
    }
    states=next;
  }
  console.log({count,cuts});
});
