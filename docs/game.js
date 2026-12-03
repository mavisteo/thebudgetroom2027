import { cycles, indicators, recordedOption } from './scenarios.js';

export const storageKey = 'budget-room.class.v1';
export const opening = { savings: 32, scores: indicators.map(() => 10) };

export function newGame(names) {
  return {
    cycle: 0,
    stage: 'scenario',
    finished: false,
    active: 0,
    groups: names.map((name, index) => ({ name: name.trim() || `Group ${index + 1}`, history: [] }))
  };
}

export const choiceFor = (state, group) => state.groups[group].history[state.cycle];
export const readyCount = state => state.groups.filter(group => group.history[state.cycle]?.revealed).length;
export const readyToAdvance = state => readyCount(state) === state.groups.length;
export const years = index => `Years ${index * 5 + 1}–${index * 5 + 5}`;

export function startDecisions(state) {
  if (state.stage !== 'scenario' || state.finished) return false;
  state.stage = 'turns';
  return true;
}

export function lockChoice(state, index, policy, reason = '') {
  const group = state.groups[index];
  const option = cycles[state.cycle]?.options.find(item => item.id === policy);
  if (state.finished || state.stage !== 'turns' || !group || !option || group.history.length !== state.cycle) return false;
  group.history.push({ policy, reason: reason.trim().slice(0, 160), revealed: false });
  return true;
}

export function revealBudget(state, index) {
  const choice = state.groups[index]?.history[state.cycle];
  if (state.finished || state.stage !== 'turns' || !choice || choice.revealed) return false;
  choice.revealed = true;
  return true;
}

export function reviewCycle(state) {
  if (state.stage !== 'turns' || state.finished || !readyToAdvance(state)) return false;
  state.stage = 'review';
  return true;
}

export function advance(state) {
  if (state.finished || state.stage !== 'review' || !readyToAdvance(state)) return false;
  if (state.cycle === cycles.length - 1) {
    state.finished = true;
    state.stage = 'news';
  } else {
    state.cycle++;
    state.active = 0;
    state.stage = 'scenario';
  }
  return true;
}

export function results(group, through = cycles.length - 1) {
  const ledger = [];
  let savings = opening.savings;
  let scores = [...opening.scores];
  for (const [index, choice] of group.history.entries()) {
    if (!choice.revealed || index > through) break;
    const cycle = cycles[index];
    const option = recordedOption(cycle, choice.policy);
    const change = cycle.revenue - cycle.services - option.cost;
    const start = savings;
    savings += change;
    scores = scores.map((score, i) => score + option.impact[i]);
    ledger.push({ index, choice, option, start, change, savings, scores });
  }
  return ledger;
}

export function restore(serialized) {
  try {
    const state = JSON.parse(serialized);
    if (!state || !Number.isInteger(state.cycle) || state.cycle < 0 || state.cycle >= cycles.length ||
        !Array.isArray(state.groups) || state.groups.length < 2 || state.groups.length > 8 ||
        !Number.isInteger(state.active) || state.active < 0 || state.active >= state.groups.length ||
        typeof state.finished !== 'boolean') return null;
    const validGroups = state.groups.every(group => typeof group?.name === 'string' && group.name.trim() &&
      group.name.length <= 24 && Array.isArray(group.history) && group.history.length >= state.cycle &&
      group.history.length <= state.cycle + 1 && group.history.every((choice, index) =>
        Boolean(choice && recordedOption(cycles[index], choice.policy)) &&
        typeof choice.reason === 'string' && choice.reason.length <= 160 &&
        typeof choice.revealed === 'boolean' && (index === state.cycle || choice.revealed)));
    if (!validGroups || (state.finished && (state.cycle !== cycles.length - 1 || !readyToAdvance(state)))) return null;

    if (state.stage === undefined) {
      state.stage = state.finished ? 'news' : state.groups.some(group => group.history.length > state.cycle) ? 'turns' : 'scenario';
    }
    if (!['scenario', 'turns', 'review', 'news'].includes(state.stage) ||
        (state.stage === 'news') !== state.finished ||
        (state.stage === 'review' && !readyToAdvance(state)) ||
        (state.stage === 'scenario' && state.groups.some(group => group.history.length > state.cycle))) return null;
    return state;
  } catch {
    return null;
  }
}
