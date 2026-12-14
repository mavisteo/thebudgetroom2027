import { needs, prices } from './game.js?v=reserves-1';
import { rounds } from './scenarios.js?v=reserves-1';

const levelNames = ['None', 'Some', 'Full'];

function direction(delta) {
  if (delta > 0) return { icon: '↑', word: 'Improves' };
  if (delta < 0) return { icon: '↓', word: 'Worsens' };
  return { icon: '→', word: 'Holds steady' };
}

export function resultCards(entry) {
  const { outcomes, index, final } = entry;
  return `<div class="outcome-cards">${outcomes.map((outcome, i) => {
    const { id, name, icon } = needs[i];
    const actor = rounds[index].cast[i].name;
    const level = final.levels[i];
    const trend = direction(outcome.delta);
    return `<article class="outcome-card tone-${id}" data-need="${id}">
      <h2><span class="outcome-icon" aria-hidden="true">${icon}</span> ${name} <span class="outcome-actor">${actor}</span></h2>
      <p class="outcome-choice">${levelNames[level]} · ${prices[level]} coins</p>
      <ol class="outcome-chain">
        <li><strong>Government</strong> ${outcome.government}</li>
        <li><strong>Result</strong> ${outcome.person}</li>
        <li><strong>Family gives up</strong> ${outcome.sacrifice}</li>
      </ol>
      <p class="outcome-trend"><span aria-hidden="true">${trend.icon}</span> <strong>${trend.word}</strong> · ${outcome.reason}</p>
    </article>`;
  }).join('')}</div>`;
}

export function followUpCards(entry) {
  return `<ul class="followup-list">${entry.outcomes.map((outcome, i) =>
    `<li class="tone-${needs[i].id}"><span aria-hidden="true">${needs[i].icon}</span><p>${outcome.later}</p></li>`).join('')}</ul>`;
}
