import { cycles, indicators, recordedOption } from './scenarios.js';
import { makeEdition } from './news.js';
import {
  storageKey, newGame, choiceFor, readyCount, readyToAdvance, years,
  startDecisions, lockChoice, revealBudget, reviewCycle, advance, results, restore
} from './game.js';

const main = document.querySelector('#main');
const pageNames = ['rules', 'setup', 'play', 'scenario', 'compare'];
let storageIssue = false;
let state = load();
let groupNames = ['', '', ''];
let compareCycle = null;
let editionGroup = 0;
let draft = {};
let view = route();

function route() {
  const hash = location.hash.slice(1);
  if (pageNames.includes(hash)) return hash;
  if (hash === 'guide') return 'rules';
  return state ? 'play' : 'rules';
}

function load() {
  try {
    return restore(localStorage.getItem(storageKey));
  } catch {
    storageIssue = true;
    return null;
  }
}

function save() {
  try {
    if (state) localStorage.setItem(storageKey, JSON.stringify(state));
    else localStorage.removeItem(storageKey);
    storageIssue = false;
  } catch {
    storageIssue = true;
  }
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const sign = value => value === 0 ? '0' : value > 0 ? `+${value}` : `−${Math.abs(value)}`;
const theme = index => ['health', 'jobs', 'families', 'community', 'save'][index % 5];
const groupMark = index => `<span class="group-mark tone-${theme(index)}" aria-hidden="true">${'ABCDEFGH'[index]}</span>`;
const badge = option => `<span class="priority tone-${option.color}">${option.label}</span>`;
const arrow = '<span aria-hidden="true">→</span>';
const link = (label, name, kind = 'secondary') => `<a class="button ${kind}" href="#${name}" data-view="${name}">${label}</a>`;
const action = (label, name, kind = 'primary') => `<button type="button" class="button ${kind}" data-action="${name}">${label}</button>`;
const turnNo = () => `Cycle ${state.cycle + 1} of ${cycles.length} · ${years(state.cycle)}`;

function go(name) {
  if (location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
  view = name;
  render(true);
}

function render(focusHeading = false) {
  for (const nav of document.querySelectorAll('header nav [data-view]')) {
    const name = nav.dataset.view;
    nav.hidden = (name === 'play' && !state) ||
      (name === 'compare' && (!state || (state.cycle === 0 && readyCount(state) === 0)));
    if (name === view || (view === 'scenario' && name === 'play')) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
  const page = {
    rules, setup: () => state ? play() : setup(),
    play: () => state ? play() : rules(),
    scenario: () => state && !state.finished ? scenario() : state ? newspaper() : rules(),
    compare: () => state ? compare() : rules()
  }[view];
  main.innerHTML = `${storageIssue ? '<p class="wrap storage-status" role="status">This browser could not save the game. Leave this tab open to keep your progress.</p>' : ''}${page()}`;
  const playNav = document.querySelector('header nav [data-view="play"]');
  playNav.textContent = state?.finished ? 'Newspaper' : 'Game';
  if (focusHeading) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.querySelector('h1')?.focus({ preventScroll: true });
  }
}

function rules() {
  return `<div class="wrap">
    <section class="intro">
      <div class="intro-copy">
        <p class="eyebrow"><span class="signal"></span> HOW TO PLAY</p>
        <h1 tabindex="-1">The Budget Room<span class="hero-dot">.</span></h1>
        <p class="intro-deck">Your group runs Singapore for 20 game years. What will you spend on today? What will you save for tomorrow?</p>
      </div>
      <div class="intro-image" aria-hidden="true"></div>
    </section>
    <section class="panel rules-panel" aria-labelledby="rules-heading">
      <h2 id="rules-heading">The rules</h2>
      <ol class="rules-list">
        <li><strong>Read the situation together.</strong> Each round covers five game years.</li>
        <li><strong>Choose one policy per group.</strong> Help patients, protect jobs, support families or save more for later.</li>
        <li><strong>Read your story, then open your budget.</strong> See who got help and what the choice did to your savings and scores.</li>
        <li><strong>Read your group’s newspaper after four rounds.</strong> Compare the Singapore each group ended up with.</li>
      </ol>
      ${link(state ? `Return to the game ${arrow}` : `Set up your groups ${arrow}`, state ? 'play' : 'setup', 'primary')}
      <p class="footnote">Use one shared screen. Your savings (also called reserves) and scores carry over between rounds. This browser saves your progress.</p>
      ${state ? `<div class="action-row">${action('Start a new game', 'reset', 'secondary')}</div>` : ''}
    </section>
  </div>`;
}

function setup() {
  return `<section class="wrap narrow panel flow-panel">
    <h1 tabindex="-1">Set up your groups</h1>
    <p class="deck">Choose two to eight groups. Group names are optional.</p>
    <form data-form="setup">
      <div class="count-row">
        <span id="count-label">Number of groups</span>
        <div class="stepper" role="group" aria-labelledby="count-label">
          <button type="button" data-action="less" aria-label="Remove a group" ${groupNames.length <= 2 ? 'disabled' : ''}>−</button>
          <output aria-live="polite">${groupNames.length}</output>
          <button type="button" data-action="more" aria-label="Add a group" ${groupNames.length >= 8 ? 'disabled' : ''}>+</button>
        </div>
      </div>
      <div class="name-grid">${groupNames.map((name, index) => `<label class="name-field">${groupMark(index)}
        <span class="sr-only">Group ${index + 1} name</span>
        <input type="text" maxlength="24" autocomplete="off" name="group-${index}" placeholder="Group ${index + 1}" value="${escape(name)}">
      </label>`).join('')}</div>
      <div class="action-row"><button class="button primary" type="submit">Read the first scenario ${arrow}</button>
        ${link('Back to rules', 'rules', 'text-button')}</div>
    </form>
  </section>`;
}

function play() {
  return { scenario, turns: turn, review: roundSummary, news: newspaper }[state.stage]();
}

function scenario() {
  const cycle = cycles[state.cycle];
  return `<section class="wrap narrow panel flow-panel scenario-page">
    <p class="light-kicker">${turnNo()}</p>
    <h1 tabindex="-1">${cycle.title}</h1>
    <p class="scenario-copy">${cycle.context}</p>
    <p class="scenario-question">${cycle.question}</p>
    ${action(`Make group decisions ${arrow}`, 'read')}
    <details class="detail-box scenario-source"><summary>What happened in Singapore?</summary>
      <p>${cycle.history}</p>
      <p class="source-links">${cycle.sources.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`).join('')}</p>
    </details>
  </section>`;
}

function groupSelector(id, index, includeStatus = false) {
  return `<label class="selector" for="${id}">Group
    <select id="${id}">${state.groups.map((group, i) => {
      const choice = includeStatus && choiceFor(state, i);
      return `<option value="${i}" ${i === index ? 'selected' : ''}>${escape(group.name)}${choice ? choice.revealed ? ' · Done' : ' · Story ready' : ''}</option>`;
    }).join('')}</select></label>`;
}

function turn() {
  const cycle = cycles[state.cycle];
  const group = state.groups[state.active];
  const choice = choiceFor(state, state.active);
  const option = choice && recordedOption(cycle, choice.policy);
  return `<div class="wrap narrow">
    <div class="turn-strip">
      <div><p class="light-kicker">${turnNo()}</p><p class="footnote">${readyCount(state)} of ${state.groups.length} groups finished this round</p></div>
      ${groupSelector('active-group', state.active, true)}
    </div>
    <section class="panel flow-panel turn-panel">
      <p class="turn-group">${groupMark(state.active)} <strong>${escape(group.name)}</strong></p>
      ${!choice ? decision(cycle) : choice.revealed ? budget(group, cycle, option, choice) : story(option)}
    </section>
  </div>`;
}

function decision(cycle) {
  const current = draft[state.active] ?? {};
  return `<h1 tabindex="-1">Choose one policy</h1>
    <p class="deck">${cycle.question}</p>
    <form data-form="decision">
      <fieldset class="policy-list"><legend class="sr-only">Choose one policy</legend>
        ${cycle.options.map(option => `<label class="policy-card tone-${option.color}">
          <input name="policy" type="radio" value="${option.id}" ${current.policy === option.id ? 'checked' : ''}>
          <span class="policy-icon" aria-hidden="true">${option.glyph}</span>
          <span class="policy-copy"><span class="policy-kicker">${option.letter} · ${option.label}</span>
            <strong>${option.title}</strong><span class="policy-description">${option.policy}</span></span>
          <span class="radio-mark" aria-hidden="true"></span>
        </label>`).join('')}
      </fieldset>
      <label for="reason" class="reason-label">Why did your group choose this? <span>Optional</span></label>
      <input class="reason-input" id="reason" name="reason" maxlength="160" autocomplete="off" value="${escape(current.reason ?? '')}" placeholder="We chose this because …">
      <div class="action-row">
        <button class="button primary" type="submit" ${current.policy ? '' : 'disabled'}>Lock choice and read story ${arrow}</button>
        ${link('Read the scenario again', 'scenario', 'text-button')}
      </div>
    </form>`;
}

function outcomeCopy(summary, vignette) {
  return `${summary ? `<p>${escape(summary)}</p>` : ''}
    <p class="outcome-vignette">${escape(vignette)}</p>`;
}

function outcomeSections(option) {
  return `<section class="story-box"><h2>What the policy changed</h2>
    ${outcomeCopy(option.summary, option.story)}
  </section>
  <section class="tradeoff-box"><h2>Who still needs help?</h2>
    ${outcomeCopy(option.tradeoff, option.tradeoffStory)}
  </section>`;
}

function story(option) {
  return `<h1 tabindex="-1">Five years later</h1>
    <p class="deck">${option.title}</p>
    ${outcomeSections(option)}
    <div class="action-row">${action(`Open the budget ${arrow}`, 'reveal')}</div>`;
}

function budget(group, cycle, option, choice) {
  const result = results(group).at(-1);
  const other = state.groups.findIndex((_, i) => !choiceFor(state, i)?.revealed);
  return `<h1 tabindex="-1">Your budget after five years</h1>
    <p class="deck">${option.title}</p>
    <div class="budget-grid">
      <div class="savings-card">
        <span>Saved for later</span><strong>${result.savings} <span>credits</span></strong>
        <p>${result.change >= 0 ? `${result.change} credits added to savings` : `${Math.abs(result.change)} credits used from savings`}</p>
      </div>
      ${budgetBreakdown(result, cycle, option)}
    </div>
    <h2 class="impact-heading">How people were affected</h2>
    <div class="impact-grid">${indicators.map((label, index) => `
      <div class="impact tone-${theme(index)}"><span>${label}</span><strong>${result.scores[index]}</strong>
        <small>${sign(option.impact[index])} this round</small></div>`).join('')}</div>
    <details class="detail-box"><summary>Read your story again</summary>
      ${outcomeSections(option)}
      ${choice.reason ? `<p><strong>Your reason</strong> ${escape(choice.reason)}</p>` : ''}
    </details>
    <div class="action-row">${other >= 0 ? action(`Go to next group ${arrow}`, 'group') : action(`Review this round ${arrow}`, 'review')}</div>`;
}

function budgetBreakdown(result, cycle, option) {
  const startingNote = result.index === 0
    ? 'Every group starts the game with the same amount set aside.'
    : 'This is the money your group saved at the end of the last round.';
  const closingNote = result.index === cycles.length - 1
    ? 'This amount helps shape the reserves story in your Year 20 newspaper.'
    : 'This amount carries over to the next round.';
  const items = [
    ['Savings at the start', result.start, startingNote],
    ['Money the government collected', sign(cycle.revenue),
      'Taxes are payments people and businesses make to the government. Income tax is based on money people earn. GST is a tax on many things we buy. The government also collects money from other sources.'],
    ['Cost of everyday services', sign(-cycle.services),
      'The government pays for services people depend on every round. This includes running schools, defending Singapore and maintaining roads.'],
    ['Cost of your policy', sign(-option.cost),
      'This is the extra money the government spends to carry out the option your group chose this round.'],
    ['Savings at the end', result.savings,
      `Start with your savings, add the money the government collected, then subtract both costs. ${closingNote}`]
  ];
  return `<section class="ledger" aria-label="Budget breakdown">
    <p class="ledger-hint">Select a line to see what it means.</p>
    ${items.map(([label, value, note]) => `<details class="ledger-item">
      <summary><span>${label}</span><span class="ledger-value">${value}</span><span class="ledger-chevron" aria-hidden="true"></span></summary>
      <p>${note}</p>
    </details>`).join('')}
  </section>`;
}

function roundSummary() {
  return `<section class="wrap panel flow-panel wide-panel">
    <p class="light-kicker">${turnNo()}</p>
    <h1 tabindex="-1">What did each group prioritise?</h1>
    <p class="deck">Whose needs came first? Who still had to wait?</p>
    ${resultsTable(state.cycle)}
    <div class="action-row">${action(state.cycle === cycles.length - 1 ? `Read the newspapers ${arrow}` : `Read the next scenario ${arrow}`, 'advance')}</div>
  </section>`;
}

function resultsTable(index) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="Group results">
    <table>
      <caption class="sr-only">Group results at the end of cycle ${index + 1}</caption>
      <thead><tr><th scope="col">Group</th><th scope="col">Policy</th><th scope="col">Savings</th>
        ${indicators.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${state.groups.map((group, i) => {
        const result = results(group, index).find(entry => entry.index === index);
        return `<tr><th scope="row"><span class="table-group">${groupMark(i)} ${escape(group.name)}</span></th>
          ${result ? `<td>${badge(result.option)}<strong class="table-policy">${result.option.title}</strong>${result.choice.reason ? `<small>${escape(result.choice.reason)}</small>` : ''}</td>
            <td><strong>${result.savings}</strong><small>${sign(result.change)} credits</small></td>
            ${result.scores.map((score, j) => `<td><strong>${score}</strong><small>${sign(result.option.impact[j])} pts</small></td>`).join('')}`
            : `<td colspan="6" class="muted">${group.history[index] ? 'Budget still closed.' : 'Still deciding.'}</td>`}</tr>`;
      }).join('')}</tbody>
    </table>
  </div>`;
}

function compare() {
  const index = Math.min(compareCycle ?? state.cycle, state.cycle);
  return `<div class="wrap">
    <section class="panel flow-panel wide-panel">
      <div class="compare-heading">
        <div><h1 tabindex="-1">Compare groups</h1><p class="deck">${cycles[index].title}</p></div>
        <label class="selector" for="compare-cycle">View cycle
          <select id="compare-cycle">${cycles.slice(0, state.cycle + 1).map((_, i) =>
            `<option value="${i}" ${i === index ? 'selected' : ''}>Cycle ${i + 1} · ${years(i)}</option>`).join('')}</select>
        </label>
      </div>
      ${resultsTable(index)}
      <p class="footnote">Bold numbers are the totals so far. Smaller numbers show what changed in this round.</p>
      ${state.finished ? journey() : ''}
      <div class="action-row">${link(state.finished ? 'Back to the newspapers' : 'Back to the game', 'play', 'primary')}</div>
    </section>
  </div>`;
}

function journey() {
  return `<section class="journey">
    <h2>Decisions across all four cycles</h2>
    <div class="table-scroll" tabindex="0" role="region" aria-label="Decisions across all four cycles">
      <table>
        <caption class="sr-only">Each group’s policy priorities across all four cycles</caption>
        <thead><tr><th scope="col">Group</th>${cycles.map((cycle, i) => `<th scope="col">Cycle ${i + 1}<small>${cycle.title}</small></th>`).join('')}</tr></thead>
        <tbody>${state.groups.map((group, i) => `<tr><th scope="row"><span class="table-group">${groupMark(i)} ${escape(group.name)}</span></th>
          ${results(group).map(result => `<td>${badge(result.option)}<small>${result.savings} credits saved</small></td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
  </section>`;
}

function newspaper() {
  const selected = Math.min(editionGroup, state.groups.length - 1);
  const group = state.groups[selected];
  const [front, ...otherStories] = makeEdition(results(group).at(-1));
  const storyCopy = (story, feature = false) => `<article class="news-story ${feature ? 'front-story' : ''}">
    <p class="news-desk">${story.name} <span>${story.value} ${story.unit}</span></p>
    <h2>${story.headline}</h2><p class="news-intro">${story.lead}</p><p>${story.detail}</p>
  </article>`;
  return `<div class="wrap newspaper-wrap">
    <div class="news-toolbar">
      <div class="edition-tabs" role="tablist" aria-label="Group newspaper editions">
        ${state.groups.map((team, index) => `
          <button type="button" role="tab" id="edition-tab-${index}" data-action="edition" data-index="${index}"
            aria-selected="${selected === index}" aria-controls="newspaper-edition" tabindex="${selected === index ? 0 : -1}">${escape(team.name)}</button>`).join('')}
      </div>
      ${action('Compare final scores', 'compare-final', 'secondary')}
    </div>
    <section class="newspaper" id="newspaper-edition" role="tabpanel" aria-labelledby="edition-tab-${selected}" tabindex="0">
      <header class="masthead">
        <h1 id="news-title" tabindex="-1">Singapore After 20 Years</h1>
        <div class="edition-line">
          <span>${escape(group.name)} edition</span><span>Year 20</span><span>Fictional game edition</span>
        </div>
      </header>
      <div class="newspaper-columns">
        ${storyCopy(front, true)}
        <div class="news-side">${otherStories.slice(0, 2).map(item => storyCopy(item)).join('')}</div>
      </div>
      <div class="news-grid">${otherStories.slice(2).map(item => storyCopy(item)).join('')}</div>
    </section>
    <section class="news-debrief">
      <h2>Discuss as a class</h2>
      <p>Read two groups’ headlines. How did their choices help shape different futures? Which earlier choice would you change, and what might you give up?</p>
      ${action('Start a new game', 'reset', 'text-button')}
    </section>
  </div>`;
}

function selectEdition(index) {
  if (index === editionGroup) return;
  editionGroup = index;
  render();
  document.getElementById(`edition-tab-${index}`)?.focus();
}

function confirmReset() {
  const dialog = document.createElement('dialog');
  dialog.className = 'panel reset-dialog';
  dialog.setAttribute('aria-labelledby', 'reset-title');
  dialog.innerHTML = `<form method="dialog">
    <h2 id="reset-title">Start a new game?</h2>
    <p>This clears the groups and decisions saved in this browser.</p>
    <div class="action-row"><button class="button secondary" value="cancel" autofocus>Keep this game</button>
      <button class="button primary" value="reset">Clear and go to the rules</button></div>
  </form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => {
    const reset = dialog.returnValue === 'reset';
    dialog.remove();
    if (!reset) return;
    state = null;
    draft = {};
    groupNames = ['', '', ''];
    compareCycle = null;
    editionGroup = 0;
    save();
    go('rules');
  }, { once: true });
  dialog.showModal();
}

document.addEventListener('click', event => {
  if (event.target.closest('.skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  const nav = event.target.closest('[data-view]');
  if (nav && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    go(nav.dataset.view);
    return;
  }
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;

  switch (button.dataset.action) {
    case 'less':
    case 'more': {
      const adding = button.dataset.action === 'more';
      if (adding) groupNames.push('');
      else groupNames.pop();
      render();
      (main.querySelector(`button[data-action="${button.dataset.action}"]:enabled`) ??
        main.querySelector('button[data-action]:enabled'))?.focus();
      break;
    }
    case 'read':
      if (startDecisions(state)) save();
      go('play');
      break;
    case 'group':
      state.active = state.groups.findIndex((_, i) => !choiceFor(state, i)?.revealed);
      save();
      render(true);
      break;
    case 'reveal':
      if (revealBudget(state, state.active)) {
        save();
        render(true);
      }
      break;
    case 'review':
      if (reviewCycle(state)) {
        save();
        render(true);
      }
      break;
    case 'advance':
      if (advance(state)) {
        draft = {};
        compareCycle = null;
        save();
        render(true);
      }
      break;
    case 'edition':
      selectEdition(Number(button.dataset.index));
      break;
    case 'compare-final':
      compareCycle = null;
      go('compare');
      break;
    case 'reset':
      confirmReset();
      break;
  }
});

main.addEventListener('keydown', event => {
  const tab = event.target.closest('[role="tab"][data-action="edition"]');
  if (!tab) return;
  const count = state.groups.length;
  const current = Number(tab.dataset.index);
  const destinations = {
    ArrowLeft: (current + count - 1) % count,
    ArrowRight: (current + 1) % count,
    Home: 0,
    End: count - 1
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  selectEdition(destinations[event.key]);
});

main.addEventListener('input', event => {
  const { name, value } = event.target;
  if (name?.startsWith('group-')) groupNames[Number(name.slice(6))] = value;
  if (name === 'reason') {
    draft[state.active] ??= {};
    draft[state.active].reason = value;
  }
});

main.addEventListener('change', event => {
  const { name, value, id } = event.target;
  if (name === 'policy') {
    draft[state.active] ??= {};
    draft[state.active].policy = value;
    main.querySelector('[data-form="decision"] button[type="submit"]').disabled = false;
    return;
  }
  if (id === 'compare-cycle') compareCycle = Number(value);
  if (id === 'active-group') {
    state.active = Number(value);
    save();
  }
  if (id) {
    render();
    document.getElementById(id)?.focus({ preventScroll: true });
  }
});

main.addEventListener('submit', event => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  const values = new FormData(form);
  if (form.dataset.form === 'setup') {
    state = newGame(groupNames.map((_, index) => values.get(`group-${index}`) ?? ''));
    save();
    go('play');
  }
  if (form.dataset.form === 'decision' && lockChoice(state, state.active, values.get('policy'), values.get('reason') ?? '')) {
    delete draft[state.active];
    save();
    render(true);
  }
});

window.addEventListener('hashchange', () => {
  view = route();
  render(true);
});

window.addEventListener('storage', event => {
  if (event.key === storageKey) {
    state = load();
    if (!state) view = 'rules';
    draft = {};
    compareCycle = null;
    editionGroup = 0;
    render();
  }
});

render();
