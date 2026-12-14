import {
  storageKey, previousStorageKey, moneyIn, mustPay, allowance, prices, helpLevels, needs, wellbeing, wellbeingTier,
  yearsFor, yearsPerRound, roundCount, surprise, indexOfRound, currentRound, planCost, tradeoffSentence,
  newGame, pastSavings, budgetHistory, budgetRules, startPlan, lockPlan, paySurprise, lockCut, nextRound,
  finishGame, restore
} from './game.js?v=reserves-1';
import { rounds } from './scenarios.js?v=reserves-1';
import { resultCards } from './outcomes.js?v=reserves-1';
import { makeEdition } from './news.js?v=reserves-1';
import { teacherGuide, coinMat, roundPrompts, reflectionQuestions } from './guide.js?v=reserves-1';

const main = document.querySelector('#main');
const pages = ['rules', 'practice', 'play', 'history', 'guide', 'mat'];
const practiceItems = [['Snack', 3], ['Milo', 2], ['Movie with friends', 6], ['Groceries for mum', 5]];
const practiceChoices = new Set();
const drafts = new Map();
let storageIssue = false;
let previousGame = null;
let state = load();
let view = route();

function route() {
  const name = location.hash.slice(1);
  return pages.includes(name) ? name : state ? 'play' : 'rules';
}

function load() {
  try {
    const saved = localStorage.getItem(storageKey);
    const current = restore(saved);
    if (current || saved === 'null') return current;
    previousGame = restore(localStorage.getItem(previousStorageKey));
    return null;
  } catch {
    storageIssue = true;
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageIssue = false;
  } catch {
    storageIssue = true;
  }
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const coins = count => `${count} ${count === 1 ? 'coin' : 'coins'}`;
const button = (label, action, kind = 'primary') =>
  `<button class="button ${kind}" type="button" data-action="${action}">${label}</button>`;
const link = (label, name, kind = 'secondary') =>
  `<a class="button ${kind}" href="#${name}" data-view="${name}">${label}</a>`;
const heading = text => `<h1 tabindex="-1">${text}</h1>`;
const bottom = controls => `<div class="screen-actions">${controls}</div>`;
const frame = content => `<section class="wrap panel flow-panel game-screen">${content}</section>`;
const list = items => items.map(text => `<li>${text}</li>`).join('');
const roundTitle = () => `Round ${state.rounds.length} of ${roundCount} · ${yearsFor(indexOfRound(state))}`;
const scenario = () => rounds[indexOfRound(state)];
const dollars = value => `$${value}`;

function go(name) {
  if (location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
  view = name;
  render(true);
}

function render(focus = false) {
  document.querySelectorAll('header nav [data-view]').forEach(item => {
    const name = item.dataset.view;
    item.hidden = (name === 'play' && !state) || (name === 'history' && latestVisibleRound() < 0);
    if (name === view) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  const page = { rules, practice, play, history: historyPage, guide: teacherGuide, mat: coinMat }[view];
  const notice = storageIssue ? '<p class="wrap storage-status" role="status">This browser could not save your game. Keep this tab open to keep playing.</p>' : '';
  main.innerHTML = notice + page();
  if (focus) {
    window.scrollTo(0, 0);
    main.querySelector('h1')?.focus({ preventScroll: true });
  }
}

function commit() {
  save();
  render(true);
}

function rules() {
  const label = state ? 'Return to the game' : 'Start the practice';
  return `<div class="wrap">
    <section class="intro">
      <div class="intro-copy">
        <h1 tabindex="-1">The Budget Room<span class="hero-dot">.</span></h1>
        <p class="intro-deck"><strong>You can’t pay for everything.</strong> Decide what matters most.</p>
      </div>
      <div class="intro-image" aria-hidden="true"></div>
    </section>
    <section class="panel flow-panel rules-panel">
      <h2>How to play</h2>
      <ol class="rules-list">
        <li>Play on your own. Read a new problem in each of the five four-year rounds.</li>
        <li>Each round gives you ${allowance} new coins. You can spend saved coins too.</li>
        <li>Choose how much to spend on health, jobs and families. Spending over 10 coins uses your reserves.</li>
        <li>Read your stories, then check your budget. Keep unused coins as savings. After round five, read your newspaper.</li>
      </ol>
      <dl class="terms">
        <div><dt>Budget</dt><dd>A plan for money coming in, money going out and money kept for later.</dd></div>
        <div><dt>Scarcity</dt><dd>There is not enough to pay for everything we want.</dd></div>
        <div><dt>Trade-off</dt><dd>To get more of one thing, we give up some of another.</dd></div>
      </dl>
      ${previousGame ? `<section class="saved-game-note">
        <h2>Continue your saved game?</h2>
        <p>Keep your choices, savings and any repair cuts. Your stories and wellbeing use the new rules.</p>
        ${bottom(button('Keep my choices', 'import-save') + button('Start a fresh game', 'skip-import', 'secondary'))}
      </section>` : bottom(link(label, state ? 'play' : 'practice', 'primary') +
        (state ? button('Start a new game', 'reset', 'text-button') : ''))}
    </section>
  </div>`;
}

function practiceSpent() {
  return [...practiceChoices].reduce((total, i) => total + practiceItems[i][1], 0);
}

function practice() {
  const left = 10 - practiceSpent();
  return frame(`<p class="light-kicker">3-minute practice</p>
    ${heading('Plan a school week')}
    <p class="deck">You have $10 in pocket money. Your budget plans what you take in, spend and set aside.</p>
    <p class="practice-total" id="practice-total" role="status">${dollars(left)} left to plan</p>
    <div class="practice-grid">${practiceItems.map(([name, cost], i) =>
      `<button type="button" class="practice-choice" data-action="practice-pick" data-index="${i}"
        aria-pressed="${practiceChoices.has(i)}"><span>${name}</span><strong>${dollars(cost)}</strong></button>`).join('')}</div>
    <p class="feedback" id="practice-message" role="status">All four choices cost $16. What will you give up?</p>
    <p class="practice-bridge">The government has the same problem, only bigger.</p>
    ${bottom(state ? link('Return to the game', 'play', 'primary') : button('Start my game', 'start-game'))}`);
}

function play() {
  if (!state) return rules();
  return { scenario: scenarioPage, plan: decision, shock: surprisePage,
    adjust: decision, story: storiesPage, budget: budgetPage, review, news: newspaper }[state.stage]();
}

function illustration(index) {
  const descriptions = ['Families queue at a neighbourhood clinic during an outbreak.', 'A customer counts her coins at a chicken rice stall.', 'A nurse checks an older patient at home.', 'A customer service worker uses an AI chatbot.', 'A delivery rider takes a water break in the heat.', 'Workers clear a flooded road during heavy rain.'];
  return `<div class="situation-art" role="img" aria-label="${descriptions[index]}" style="--x:${index % 3 * 50}%;--y:${index < 3 ? 0 : 100}%"></div>`;
}

function scenarioPage() {
  const { title, context, question, history: background, sources, cast } = scenario();
  const previous = budgetHistory(state, indexOfRound(state) - 1).at(-1);
  const scenes = [
    ...(previous ? previous.outcomes.map((result, i) => ({
      label: needs[i].name,
      amount: prices[previous.final.levels[i]],
      title: rounds[previous.index].cast[i].name,
      copy: result.later
    })) : []),
    { label: 'The situation', title, copy: context },
    ...cast.map(({name, problem}, i) => ({
      label: needs[i].icon + '  ' + needs[i].name, title: name, copy: problem
    })),
    { label: 'Your decision', title: question, copy: `You have 10 new coins and ${coins(pastSavings(state))} in reserve. Full help for everyone costs 18 coins.` }
  ];
  const step = Math.min(scenes.length - 1, Math.max(0, Number.isInteger(state.scene) ? state.scene : 0));
  const scene = scenes[step];
  const last = step === scenes.length - 1;
  const recapCount = previous?.outcomes.length ?? 0;
  const recap = step < recapCount;
  const position = recap ? step : step - recapCount;
  const count = recap ? recapCount : scenes.length - recapCount;
  const next = recap && position === count - 1 ? 'Start round ' + (indexOfRound(state) + 1) : 'Next';
  const section = recap ? 'Looking back at round ' + (previous.index + 1) : roundTitle();
  return `<section class="wrap cinema">
    <div class="scene-still${recap ? ' scene-recap' : position === 0 ? ' illustrated' : ''}" style="--pan:${Math.round(100 * position / (count - 1))}%">
      <div class="scene-meta"><span>${section}</span><span>${position + 1} of ${count}</span></div>
      ${recap ? `<svg class="recap-clock" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M29 66A80 80 0 1 1 24 123M29 28v38h38"/>
        <path d="M100 52v48l33 21"/><circle cx="100" cy="100" r="4"/>
      </svg>` : ''}
      ${!recap && position === 0 ? illustration(indexOfRound(state)) : ''}
      <div class="scene-copy">
        <p class="scene-label">${recap ? `You gave ${coins(scene.amount)} to ${scene.label}` : scene.label}</p>
        ${heading(scene.title)}
        <p class="scene-text">${scene.copy}</p>
      </div>
      <div class="scene-track" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<i class="${i <= position ? 'seen' : ''}"></i>`).join('')}</div>
    </div>
    <div class="scene-actions">
      ${step ? button('Back', 'scene-back', 'secondary') : ''}
      ${last ? button('Open the budget choices', 'start-plan') : button(next, 'scene-next')}
    </div>
    ${last ? `<details class="detail-box"><summary>What happened in Singapore?</summary>
      <p>${background}</p><p class="source-links">${sources.map(([label, url]) =>
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')}</p>
    </details>` : ''}
  </section>`;
}

function draftForRound() {
  const cut = state.stage === 'adjust';
  const key = `${indexOfRound(state)}-${cut}`;
  if (!drafts.has(key)) {
    const prior = currentRound(state).plan;
    drafts.set(key, {
      levels: prior ? [...prior.levels] : [0, 0, 0]
    });
  }
  return drafts.get(key);
}

function moneyBanner(left, fresh) {
  const unspent = Math.max(0, fresh);
  const reserve = Math.max(0, left - unspent);
  return `<div><span>Left to spend</span><strong>${left < 0 ? 'Over by ' + coins(-left) : coins(left)}</strong></div>
    <div><span>New coins left</span><strong>${unspent}</strong></div>
    <div><span>Reserves left</span><strong>${reserve}</strong></div>`;
}

function decision() {
  const adjusting = state.stage === 'adjust';
  const { levels } = draftForRound();
  const pricesAfterBill = budgetRules(state);
  const limit = adjusting ? pricesAfterBill.limit : allowance + pastSavings(state);
  const fresh = allowance - (adjusting ? pricesAfterBill.fromAllowance : 0) - planCost(levels);
  const left = limit - planCost(levels);
  const current = scenario();
  const introduced = adjusting ? `<p class="alert-panel">The repair leaves ${coins(limit)} for your choices. Give less help in at least one area to fit the smaller budget.</p>` : '';
  return frame(`<p class="light-kicker">${roundTitle()}</p>
    ${heading(adjusting ? 'Make room for the bill' : 'Share your coins')}
    <form data-form="plan" data-limit="${limit}">
      <div class="funds" role="status" aria-atomic="true">${moneyBanner(left, fresh)}</div>
      <p class="funding-source">${moneyIn} in − ${mustPay} fixed costs + ${pastSavings(state)} in reserves${adjusting ? ' − 4 for repairs' : ''} = ${coins(limit)} to start.</p>
      ${introduced}
      <p class="decision-problem"><strong>${current.title}${current.title.endsWith('?') ? '' : '.'}</strong> ${current.question}</p>
      ${current.dependency ? `<p class="dependency">${current.dependency}</p>` : ''}
      <div class="allocation">${needs.map((need, i) => `
        <fieldset class="allocation-row tone-${need.id}">
          <legend class="sr-only">${need.name}</legend>
          <div class="need-label"><span class="need-icon" aria-hidden="true">${need.icon}</span><div>
            <strong>${need.name} · ${current.cast[i].name}</strong><span>${current.cast[i].help}</span>
          </div></div>
          <div class="level-options">${prices.map((price, level) => `
            <button type="button" class="level-button" data-action="allocate" data-need="${i}" data-level="${level}"
              aria-label="${need.name}: ${helpLevels[level]}, ${coins(price)}"
              aria-pressed="${levels[i] === level}"
              ${adjusting && level > currentRound(state).plan.levels[i] ? 'disabled' : ''}>
              <span>${level === 0 ? 'None' : level === 1 ? 'Some' : 'Full'}</span><strong>${price}</strong>
            </button>`).join('')}</div>
        </fieldset>`).join('')}</div>
      <p class="allocation-note" id="allocation-note" role="status">${budgetMessage(left, fresh)}</p>
      ${bottom(`<button class="button primary" id="lock-plan" ${left < 0 ? 'disabled' : ''}>${adjusting ? 'Lock the revised budget' : 'Lock my budget'}</button>`)}
    </form>`);
}

function budgetMessage(left, fresh) {
  if (left < 0) return `Reduce spending by at least ${coins(-left)} to pay for repairs.`;
  if (fresh < 0) return `Your plan uses ${coins(-fresh)} from reserves. You will have ${coins(left)} left.`;
  if (fresh === 0) return `You will keep ${coins(left)} in reserve.`;
  return `You will add ${coins(fresh)} to reserves, bringing your total to ${coins(left)}.`;
}

function surprisePage() {
  const { fromSavings, fromAllowance } = budgetRules(state);
  return frame(`<p class="light-kicker">${roundTitle()} · Surprise bill</p>
    <div class="repair-scene">${illustration(5)}<div>${heading('Heavy rain floods a road')}
    <p class="scenario-copy">The government must pay ${coins(surprise.cost)} to fix the road. Use savings first. If you are short, use some of this round’s coins.</p>
    <p class="alert-panel"><strong>${coins(fromSavings)} from savings${fromAllowance ? ` · ${coins(fromAllowance)} from this round` : ''}</strong></p>
    </div></div>
    ${bottom(button('Pay the repair bill', 'pay-surprise'))}`);
}

function storiesPage() {
  const result = budgetHistory(state).at(-1);
  return frame(`<p class="light-kicker">${roundTitle()}</p>${heading('Four Years Later')}
    ${resultCards(result)}
    ${bottom(button('Open the budget', 'open-budget'))}`);
}

function wellbeingBars(scores) {
  return `<div class="wellbeing-grid" aria-label="How people are doing">${needs.map(({ id, name, icon }, i) => {
    const level = wellbeingTier(scores[i]);
    return `<div class="wellbeing-item tone-${id}"><strong><span aria-hidden="true">${icon}</span> ${name}</strong>
      <span class="wellbeing-track" aria-hidden="true">${[0, 1, 2].map(segment =>
        `<i class="${segment <= level ? 'filled' : ''}"></i>`).join('')}</span>
      <span>${wellbeing[level]}</span></div>`;
  }).join('')}</div>`;
}

function showBudgetInfo(topic) {
  const { kept, savings, drawn } = budgetHistory(state).at(-1);
  const explanations = {
    taxes: ['What are taxes?',
      'Taxes are money people and businesses must pay to the government. For example, you pay GST when you buy many goods and services. Taxes and other sources bring in ' + coins(moneyIn) + ' each round.'],
    costs: ['What must the government pay for?',
      'The government pays for schools, the police and defence. It also maintains infrastructure, such as roads and bridges. In this game, these costs are fixed at ' + coins(mustPay) + ' each round.'],
    reserves: ['What are reserves?',
      'Reserves are savings the government keeps for future needs, such as urgent repairs. ' +
      (drawn ? 'Your choices use ' + coins(drawn) + ' from reserves.' : kept ? 'You add ' + coins(kept) + ' to the reserves this round.' : 'You add nothing to the reserves this round.') +
      ' The reserves now hold ' + coins(savings) + '.']
  };
  const [title, text] = explanations[topic];
  const dialog = document.createElement('dialog');
  dialog.className = 'panel reset-dialog budget-info';
  dialog.setAttribute('aria-labelledby', 'info-title');
  dialog.setAttribute('aria-describedby', 'info-copy');
  dialog.innerHTML = `<form method="dialog"><h2 id="info-title">${title}</h2>
    <p id="info-copy">${text}</p><button class="button primary" autofocus>Close</button></form>`;
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  document.body.append(dialog);
  dialog.showModal();
}

function budgetPage() {
  const result = budgetHistory(state).at(-1);
  const { start, spent, kept, drawn, savings, fromSavings, fromAllowance } = result;
  const steps = [
    ['Money in', `+${moneyIn}`, 'taxes'],
    ['Must pay', `−${mustPay}`, 'costs'],
    ['Your choices', `−${spent}`]
  ];
  if (fromAllowance > 0) steps.push(['Repair bill', `−${fromAllowance}`]);
  steps.push(drawn ? ['From reserves', '+' + drawn, 'reserves'] : ['Saved this round', kept, 'reserves']);
  return frame(`<p class="light-kicker">${roundTitle()}</p>${heading('Your budget after four years')}
    <dl class="budget-strip" aria-label="Budget breakdown">${steps.map(([label, value, topic]) =>
      `<div><dt>${topic ? `<button class="budget-help" type="button" data-action="budget-info" data-topic="${topic}" aria-haspopup="dialog">${label}<span aria-hidden="true">i</span></button>` : label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <p class="budget-caption">Select a card marked ⓘ to learn more.</p>
    <p class="savings-total"><strong>${coins(savings)} saved in total</strong>
      <span>${start} at the start${fromSavings ? ` − ${fromSavings} for repairs` : ''}${drawn ? ' − ' + drawn + ' for your choices' : ' + ' + kept + ' saved this round'}</span></p>
    <h2>Wellbeing across rounds</h2>
    ${wellbeingBars(result.scores)}
    ${bottom(button('Review this round', 'review') + button('Read the stories again', 'reread', 'text-button'))}`);
}

function roundCard(outcome) {
  const { index, final, savings, scores } = outcome;
  return `<article class="round-card">
    <p class="light-kicker">Round ${index + 1} · ${yearsFor(index)}</p>
    <h2>${rounds[index].title}</h2>
    <p>${final.line ? escape(tradeoffSentence(final.line)) : needs.map((need, i) => need.name + ' · ' + coins(prices[final.levels[i]])).join(' / ')}</p>
    <strong>${coins(savings)} saved in total</strong>
    ${wellbeingBars(scores)}
  </article>`;
}

function review() {
  const last = state.rounds.length === roundCount;
  return frame(`<p class="light-kicker">${roundTitle()}</p>${heading('Review your choices')}
    ${roundCard(budgetHistory(state).at(-1))}
    <section class="discussion-panel"><h2>Pause and reflect</h2><ul>${list(roundPrompts)}</ul></section>
    ${bottom(last ? button('Read your newspaper', 'finish') : button('See what happened next', 'advance'))}`);
}

function latestVisibleRound() {
  if (!state) return -1;
  return indexOfRound(state) - (['budget', 'review', 'news'].includes(state.stage) ? 0 : 1);
}

function historyPage() {
  const visible = latestVisibleRound();
  if (visible < 0) return play();
  return frame(`${heading('Your choices')}
    <div class="round-cards">${budgetHistory(state, visible).map(roundCard).join('')}</div>
    ${bottom(link(state.stage === 'news' ? 'Back to your newspaper' : 'Back to the game', 'play', 'primary'))}`);
}

function newspaper() {
  const history = budgetHistory(state);
  const year = state.rounds.length * yearsPerRound;
  const [lead, ...articles] = makeEdition(history);
  function article(story, feature = false) {
    return `<article class="news-story ${feature ? 'front-story' : ''}">
      <p class="news-desk">${story.name} <span>${story.label}</span></p>
      <h2>${story.headline}</h2><p class="news-intro">${story.lead}</p><p>${story.detail}</p>
    </article>`;
  }
  const showPaper = `<section class="newspaper">
      <header class="masthead">
        <h1 tabindex="-1">Singapore After ${year} Years</h1>
        <div class="edition-line"><span>Your budget edition</span><span>Year ${year}</span><span>Fictional game edition</span></div>
      </header>
      <div class="newspaper-columns">${article(lead, true)}<div class="news-side">${articles.map(item => article(item)).join('')}</div></div>
      <section class="followups"><h2>How Singapore coped with the heat in the final round</h2>
        <ul class="followup-list">${needs.map(need => `<li class="tone-${need.id}"><strong>${need.name}</strong><p>${[lead, ...articles].find(story => story.name === need.name).finalReport}</p></li>`).join('')}</ul></section>
    </section>`;
  return `<div class="wrap newspaper-wrap"><div class="news-toolbar">${link('Review your five choices', 'history')}</div>
    ${showPaper}
    <section class="discussion-panel">
      <h2>Question the model</h2>
      <p>The game gives each choice a price and predicts how much it helps. Real budgets have more needs and more people affected. There is no single correct budget.</p>
      <ul>${list(['Who is missing?', 'Do you agree with these effects?', 'Who should get a say?'])}</ul>
      <h2>Individual exit ticket</h2><ol>${list(reflectionQuestions)}</ol>
    </section>
  </div>`;
}

function allocate(element) {
  const draft = draftForRound();
  const i = Number(element.dataset.need);
  const level = Number(element.dataset.level);
  const form = element.form;
  const limit = Number(form.dataset.limit);
  const adjusting = state.stage === 'adjust';
  const previous = draft.levels[i];
  draft.levels[i] = level;
  const left = limit - planCost(draft.levels);
  if (!adjusting && left < 0) {
    draft.levels[i] = previous;
    form.querySelector('#allocation-note').textContent =
      `Scarcity: you need ${coins(-left)} more for that choice. Give less help somewhere else first.`;
    return;
  }
  form.querySelectorAll(`[data-need="${i}"]`).forEach(control =>
    control.setAttribute('aria-pressed', String(control === element)));
  const fresh = allowance - (adjusting ? budgetRules(state).fromAllowance : 0) - planCost(draft.levels);
  form.querySelector('.funds').innerHTML = moneyBanner(left, fresh);
  form.querySelector('#allocation-note').textContent = budgetMessage(left, fresh);
  form.querySelector('#lock-plan').disabled = left < 0;
}

function pickPractice(element, index) {
  const [, cost] = practiceItems[index];
  const message = main.querySelector('#practice-message');
  if (practiceChoices.has(index)) {
    practiceChoices.delete(index);
  } else if (10 - practiceSpent() < cost) {
    message.textContent = 'Scarcity: you do not have enough money. Remove one choice to make room.';
    return;
  } else {
    practiceChoices.add(index);
  }
  main.querySelector('#practice-total').textContent = `${dollars(10 - practiceSpent())} left to plan`;
  message.textContent = 'What did you choose to keep? What did you give up?';
  element.setAttribute('aria-pressed', String(practiceChoices.has(index)));
}

function resetDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'panel reset-dialog';
  dialog.innerHTML = `<form method="dialog"><h2>Start a new game?</h2>
    <p>This clears your game progress saved in this browser.</p>
    <div class="action-row"><button class="button secondary" value="keep" autofocus>Keep this game</button>
    <button class="button primary" value="reset">Clear and start again</button></div></form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => {
    const reset = dialog.returnValue === 'reset';
    dialog.remove();
    if (!reset) return;
    state = null;
    drafts.clear();
    practiceChoices.clear();
    save();
    go('rules');
  }, { once: true });
  dialog.showModal();
}

document.addEventListener('click', event => {
  const nav = event.target.closest('a[data-view]');
  if (nav && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    go(nav.dataset.view);
    return;
  }
  const control = event.target.closest('button[data-action]');
  if (!control || control.disabled) return;
  const action = control.dataset.action;
  const index = Number(control.dataset.index);

  switch (action) {
    case 'budget-info': showBudgetInfo(control.dataset.topic); return;
    case 'import-save':
      if (previousGame) {
        state = previousGame;
        previousGame = null;
        save();
        go('play');
      }
      return;
    case 'skip-import':
      previousGame = null;
      save();
      go('practice');
      return;
    case 'start-game':
      if (!state) {
        state = newGame();
        save();
      }
      go('play');
      return;
    case 'practice-pick': pickPractice(control, index); return;
    case 'print': window.print(); return;
    case 'reset': resetDialog(); return;
    case 'allocate': allocate(control); return;
    case 'scene-next':
    case 'scene-back':
      if (state.stage === 'scenario') {
        state.scene = (Number.isInteger(state.scene) ? state.scene : 0) + (action === 'scene-next' ? 1 : -1);
        commit();
      }
      return;
    case 'start-plan': if (startPlan(state)) commit(); return;
    case 'pay-surprise': if (paySurprise(state)) commit(); return;
    case 'advance': if (nextRound(state)) commit(); return;
    case 'finish': if (finishGame(state)) commit(); return;
    case 'open-budget':
    case 'reread':
    case 'review':
      state.stage = { 'open-budget': 'budget', reread: 'story', review: 'review' }[action];
      commit();
      return;
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (form.dataset.form !== 'plan') return;
  event.preventDefault();
  const input = draftForRound();
  if (state.stage === 'adjust' ? lockCut(state, input) : lockPlan(state, input)) commit();
});

window.addEventListener('popstate', () => {
  view = route();
  render(true);
});
window.addEventListener('hashchange', () => {
  view = route();
  render(true);
});
render();
