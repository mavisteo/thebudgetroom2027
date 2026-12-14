import { needs, prices, reservesTier, wellbeingTier } from './game.js?v=reserves-1';

const coins = n => n + (n === 1 ? ' coin' : ' coins');
const headlines = [
  ['Patients face more barriers to care', 'Access to care remains uneven', 'Patients find it easier to get care'],
  ['Workers struggle to keep regular hours', 'Job security varies across workplaces', 'More workers keep steady hours'],
  ['Households face tough choices over bills and care', 'Families still face gaps in support', 'Families find it easier to cover daily needs']
];

// Each row describes a policy across the affected population in the simulation.
const coverage = [
  [
    ['During the outbreak, clinics kept their usual hours and queues grew.', 'One extra evening clinic shortened queues, but patients still waited until the next day.', 'Extra nurses helped clinics see patients the same evening during the outbreak.'],
    ['Cafés received no wage support during the outbreak, so workers lost shifts.', 'Wage support restored some café shifts, but workers still earned less.', 'Wage support helped cafés keep staff on their usual shifts during the outbreak.'],
    ['Without bill support, households used savings to pay for electricity during the outbreak.', 'Grocery vouchers reduced food costs, but households still faced high power bills.', 'Help with groceries and power bills protected household savings during the outbreak.']
  ],
  [
    ['As prices rose, patients put off check-ups to pay for medicine.', 'Medicine cost less, but check-up fees still stretched budgets.', 'Lower fees helped patients afford both medicine and check-ups as prices rose.'],
    ['Higher electricity bills forced hawkers to shorten opening hours.', 'Repairs kept fridges working, but high electricity bills still squeezed hawkers.', 'New energy-saving fridges helped hawkers cut power bills and keep stalls open longer.'],
    ['Higher power bills left families with less money for tuition.', 'Electricity discounts helped families keep some tuition lessons.', 'Lower grocery and power bills helped families keep weekly tuition.']
  ],
  [
    ['Without home visits, seniors had to wait for relatives to take them to clinics.', 'Monthly visits brought nurses to seniors’ homes, but some checks still had to wait.', 'Regular home visits helped nurses spot problems early and check on seniors again.'],
    ['Without training places, shop workers struggled to find work in eldercare.', 'Short courses opened up weekend care work, but weekday jobs remained harder to find.', 'Longer courses and hiring support helped shop workers move into regular eldercare jobs.'],
    ['A shortage of daytime care forced working carers to take unpaid leave.', 'One afternoon of care a week saved some shifts, but carers still needed leave.', 'Several afternoons of care helped working carers keep their regular shifts.']
  ],
  [
    ['As AI changed jobs, workers facing stress lacked affordable counselling and missed work.', 'Two low-cost counselling sessions helped with stress, but workers still waited for follow-up care.', 'Regular counselling helped workers manage stress and miss fewer days of work.'],
    null, null
  ],
  [
    ['During the hot spell, clinics had no extra appointments and patients waited longer.', 'Extra appointments shortened waits on some hot afternoons, but queues remained on other days.', 'Extra clinic staff helped patients get same-day care during the hot spell.'],
    ['Delivery workers lost pay when they stopped to rest in the heat.', 'Paid breaks protected earnings on long shifts, but shorter shifts still paid less during the heat.', 'Paid breaks let delivery workers rest in the heat without losing income.'],
    ['Without help with cooling costs, households put off buying fans during the hot spell.', 'Electricity discounts let families run existing fans longer, but new fans remained expensive.', 'Help with fans and electricity bills gave children cooler places to study.']
  ]
];

function report(entry, i) {
  const [, jobs, care] = entry.final.levels;
  if (entry.index !== 3 || i === 0) return coverage[entry.index][i][entry.final.levels[i]];
  if (i === 2) return [
    'Without after-school care, parents had to collect children themselves, limiting their working hours.',
    'One afternoon of childcare helped parents, but families still had to cover other school days.',
    'Three afternoons of childcare made it easier for parents to plan work around school hours.'
  ][care];
  if (!jobs && !care) return 'As AI took over routine tasks, workers without training or childcare lost jobs.';
  if (!jobs) return 'Childcare freed up time, but parents could not afford training and lost shifts as AI changed jobs.';
  if (!care) return 'School pick-up kept parents out of training, so they lost shifts as AI changed jobs.';
  return jobs === 2 ? 'Childcare and longer courses helped parents learn new tasks and keep regular shifts as AI changed jobs.'
    : 'Childcare let parents attend short courses and keep their jobs as AI took over routine tasks.';
}

export function makeEdition(history) {
  const final = history.at(-1);
  const repair = history.find(entry => entry.fromSavings + entry.fromAllowance > 0);
  const cuts = needs.filter((_, i) => repair.final.levels[i] < repair.initial.levels[i]);
  const reserves = {
    name: 'Reserves', label: coins(final.savings), tier: reservesTier(final.savings),
    headline: 'Singapore ends 20 years with ' + coins(final.savings) + ' in reserve',
    lead: repair.fromAllowance
      ? `The repair bill took ${coins(repair.fromSavings)} from reserves and ${coins(repair.fromAllowance)} from that round’s budget.`
      : `Reserves covered the entire ${repair.fromSavings}-coin repair bill.`,
    detail: cuts.length ? 'To pay for repairs, the government cut planned spending on ' + cuts.map(n=>n.name.toLowerCase()).join(' and ') + '.'
      : 'The government kept all the support it planned for that round.'
  };
  const drawn = history.reduce((sum, entry) => sum + entry.drawn, 0);
  if (drawn) reserves.detail += ` Across five budgets, the government used ${coins(drawn)} from reserves for health, jobs or family support.`;
  const stories = needs.map(({name}, i) => {
    const amounts = history.map(entry => prices[entry.final.levels[i]]);
    const total = amounts.reduce((a,b) => a+b, 0);
    const tier = wellbeingTier(final.scores[i]);
    const funded = amounts.filter(Boolean).length;
    const full = amounts.filter(n => n === prices[2]).length;
    const priority = history.slice(0,-1).sort((a,b) => a.outcomes[i].delta - b.outcomes[i].delta || b.index-a.index);
    const examples = [priority[0], priority.at(-1)];
    if (i === 1 && !examples.includes(history[3])) examples[tier === 0 ? 1 : 0] = history[3];
    const lead = funded === 0 ? 'None of the five budgets set aside extra money for this area.'
      : `The government spent ${coins(total)} across ${funded === 1 ? 'one budget' : funded + ' budgets'}.` +
        (full ? ` It paid for full support ${full === 1 ? 'once' : 'in ' + full + ' rounds'}.` : ' It covered only part of the cost each time.');
    return { name, label: coins(total), tier, headline: headlines[i][tier], lead,
      detail: examples.sort((a,b) => a.index-b.index).map(entry=>report(entry,i)).join(' '),
      finalReport: report(final,i) };
  });
  return [reserves, ...stories].sort((a,b) => a.tier - b.tier);
}
