import { resolveRound } from './scenarios.js?v=reserves-1';

export const storageKey = 'budget-room.student.v4';
export const previousStorageKey = 'budget-room.student.v3';
export const moneyIn = 30;
export const mustPay = 20;
export const allowance = moneyIn - mustPay;
export const prices = [0, 3, 6];
export const helpLevels = ['No extra help', 'Some help', 'Full help'];
export const needs = [
  { id: 'health', name: 'Health', icon: '✚' },
  { id: 'jobs', name: 'Jobs', icon: '▤' },
  { id: 'families', name: 'Families', icon: '♥' }
];
export const wellbeing = ['Struggling', 'Coping', 'Doing well'];
export const wellbeingTier = score => score < 8 ? 0 : score < 14 ? 1 : 2;
export const reservesTier = savings => savings < 4 ? 0 : savings < 12 ? 1 : 2;
export const yearsPerRound = 4;
export const roundCount = 5;
export const surprise = { round: 2, cost: 4 };
const openingSavings = 0;
const stages = ['scenario', 'plan', 'shock', 'adjust', 'story', 'budget', 'review', 'news'];

const newRound = () => ({ plan: null, cut: null });
export const indexOfRound = state => state.rounds.length - 1;
export const currentRound = state => state.rounds.at(-1);
export const planCost = levels => levels.reduce((total, level) => total + prices[level], 0);
export const tradeoffSentence = line => `I’m choosing ${line[0]}, so I’m giving up ${line[1]} because ${line[2]}.`;
export const yearsFor = index => `Years ${index * yearsPerRound + 1}–${(index + 1) * yearsPerRound}`;

export function newGame() {
  return { rounds: [newRound()], stage: 'scenario' };
}

function validLevels(levels) {
  return Array.isArray(levels) && levels.length === needs.length &&
    levels.every(level => Number.isInteger(level) && level >= 0 && level < prices.length);
}

function validLine(line) {
  return Array.isArray(line) && line.length === 3 &&
    line.every(part => typeof part === 'string' && part.trim() && part.length <= 100);
}

function validPlan(input, limit) {
  return input && validLevels(input.levels) && planCost(input.levels) <= limit && (input.line === undefined || validLine(input.line));
}

function copyPlan(input) {
  return { levels: [...input.levels], ...(input.line ? { line: input.line.map(part => part.trim()) } : {}) };
}

function billFor(index, start) {
  const bill = index === surprise.round ? surprise.cost : 0;
  const fromSavings = Math.min(start, bill);
  const fromAllowance = bill - fromSavings;
  return { fromSavings, fromAllowance, limit: allowance + start - bill };
}

export function budgetHistory(state, through = indexOfRound(state)) {
  let savings = openingSavings;
  let scores = needs.map(() => 10);
  const history = [];
  for (const [index, round] of state.rounds.entries()) {
    if (index > through || !round.plan) break;
    const rules = billFor(index, savings);
    const final = round.cut ?? round.plan;
    const spent = planCost(final.levels);
    if (spent > rules.limit) break;
    const kept = Math.max(0, allowance - rules.fromAllowance - spent);
    const drawn = Math.max(0, spent - (allowance - rules.fromAllowance));
    const start = savings;
    savings = start - rules.fromSavings - drawn + kept;
    const outcomes = resolveRound(index, final.levels);
    scores = scores.map((score, i) => score + outcomes[i].delta);
    history.push({ index, initial: round.plan, final, spent, kept, drawn, start, savings, scores, outcomes, ...rules });
  }
  return history;
}

export function pastSavings(state) {
  return budgetHistory(state, indexOfRound(state) - 1).at(-1)?.savings ?? openingSavings;
}

export function budgetRules(state) {
  return billFor(indexOfRound(state), pastSavings(state));
}

function requiresCut(state) {
  return planCost(currentRound(state).plan.levels) > budgetRules(state).limit;
}

function validCut(cut, initial, limit) {
  return validPlan(cut, limit) && cut.levels.every((level, i) => level <= initial.levels[i]);
}

export function startPlan(state) {
  if (state.stage !== 'scenario') return false;
  delete state.scene;
  state.stage = 'plan';
  return true;
}

export function lockPlan(state, input) {
  if (state.stage !== 'plan' || !validPlan(input, allowance + pastSavings(state))) return false;
  currentRound(state).plan = copyPlan(input);
  state.stage = indexOfRound(state) === surprise.round ? 'shock' : 'story';
  return true;
}

export function paySurprise(state) {
  if (state.stage !== 'shock') return false;
  state.stage = requiresCut(state) ? 'adjust' : 'story';
  return true;
}

export function lockCut(state, input) {
  if (state.stage !== 'adjust' || !requiresCut(state)) return false;
  const round = currentRound(state);
  if (!validCut(input, round.plan, budgetRules(state).limit)) return false;
  round.cut = copyPlan(input);
  state.stage = 'story';
  return true;
}

export function nextRound(state) {
  if (state.stage !== 'review' || state.rounds.length >= roundCount) return false;
  state.rounds.push(newRound());
  state.stage = 'scenario';
  return true;
}

export function finishGame(state) {
  if (state.stage !== 'review' || state.rounds.length !== roundCount) return false;
  state.stage = 'news';
  return true;
}

export function restore(serialized) {
  try {
    const state = JSON.parse(serialized);
    if (!state || !stages.includes(state.stage) || !Array.isArray(state.rounds) ||
        state.rounds.length < 1 || state.rounds.length > roundCount) return null;
    const current = indexOfRound(state);
    const editing = ['scenario', 'plan'].includes(state.stage);
    for (const [index, round] of state.rounds.entries()) {
      const isCurrent = index === current;
      if (!round || !Object.hasOwn(round, 'plan') || !Object.hasOwn(round, 'cut')) return null;
      if (isCurrent && editing) {
        if (round.plan !== null || round.cut !== null) return null;
        continue;
      }
      const start = budgetHistory(state, index - 1).at(-1)?.savings ?? openingSavings;
      if (!validPlan(round.plan, allowance + start)) return null;
      const { limit } = billFor(index, start);
      const short = planCost(round.plan.levels) > limit;
      const beforeCut = isCurrent && ['shock', 'adjust'].includes(state.stage);
      if (round.cut !== null && (beforeCut || !short || !validCut(round.cut, round.plan, limit))) return null;
      if (short && round.cut === null && !beforeCut) return null;
    }
    if ((['shock', 'adjust'].includes(state.stage) && current !== surprise.round) ||
        (state.stage === 'adjust' && !requiresCut(state)) ||
        (state.stage === 'news' && state.rounds.length !== roundCount)) return null;
    return state;
  } catch {
    return null;
  }
}
