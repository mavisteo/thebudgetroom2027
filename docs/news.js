import { helpLevels, needs, prices, reservesTier, wellbeingTier, yearsFor } from './game.js';
import { rounds } from './scenarios.js';

const coins = amount => `${amount} ${amount === 1 ? 'coin' : 'coins'}`;
const lowerFirst = text => text.charAt(0).toLowerCase() + text.slice(1);

function featuredResult(history, i) {
  return history.reduce((featured, entry) =>
    Math.abs(entry.outcomes[i].delta) >= Math.abs(featured.outcomes[i].delta) ? entry : featured);
}

export function makeEdition(history) {
  const final = history.at(-1);
  const repair = history.find(entry => entry.fromSavings + entry.fromAllowance > 0);
  const repairTotal = repair.fromSavings + repair.fromAllowance;
  const repairSource = repair.fromAllowance
    ? `You used ${coins(repair.fromSavings)} from savings and ${coins(repair.fromAllowance)} from that round’s budget.`
    : `Your savings covered all ${repairTotal} coins for repairs.`;
  const cutHelp = repair.final.levels.some((level, i) => level < repair.initial.levels[i]);
  const savingsArticle = {
    name: 'Savings',
    label: coins(final.savings),
    tier: reservesTier(final.savings),
    headline: `You finish with ${coins(final.savings)} in savings`,
    lead: repairSource,
    detail: cutHelp
      ? 'You reduced some planned help to pay the repair bill.'
      : 'You covered the repair bill and kept the help you had planned that round.'
  };

  const stories = needs.map(({ name }, i) => {
    const entry = featuredResult(history, i);
    const outcome = entry.outcomes[i];
    const level = entry.final.levels[i];
    return {
      name,
      label: yearsFor(entry.index),
      tier: wellbeingTier(final.scores[i]),
      headline: outcome.person.split('. ')[0].replace(/\.$/, ''),
      lead: `You chose ${helpLevels[level].toLowerCase()} (${coins(prices[level])}) for ${rounds[entry.index].cast[i].name}. The government ${lowerFirst(outcome.government)}`,
      detail: `${outcome.person} The family gave up ${lowerFirst(outcome.sacrifice)}${entry.index === final.index ? '' : ' ' + outcome.later}`
    };
  });
  return [savingsArticle, ...stories].sort((a, b) => a.tier - b.tier);
}
