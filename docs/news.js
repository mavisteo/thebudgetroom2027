import { reservesTier, wellbeing, wellbeingTier } from './game.js';

const desks = [
  {
    name: 'Savings', stories: [
      ['Emergency savings run low as schools face delays',
        'With little money set aside and another shock on the horizon, ministers are weighing a loan from other countries. They are also looking at putting off school repairs and spending less on new defence equipment.',
        'At one school, classes are still taking turns to use the only science lab. Students had been told a second lab would open this year.'],
      ['Government keeps a safety net but puts big plans on hold',
        'The country has money saved for an emergency. Ministers say a long crisis could use it up quickly, so some new projects will start later.',
        'For now, pupils at one growing school will share a crowded hall while the school waits for an extension.'],
      ['Emergency fund gives Singapore room to act when the next crisis hits',
        'The government can send help quickly if prices rise again or clinics suddenly get busier. Existing school and transport plans can keep going in the meantime.',
        'Some families wonder whether more of that money could have helped them when bills were hardest to pay.']
    ]
  },
  {
    name: 'Families', stories: [
      ['Families put plans on hold as childcare costs rise',
        'Childcare is still expensive for some families, especially when parents work late. A few parents say they would like another child and want to wait until they feel more settled.',
        'A parent in Jurong gives up one evening shift a week. She uses part of her holiday savings to pay for childcare.'],
      ['Some parents find help while others still put family plans on hold',
        'Support has made it easier for some families to pay their bills or find care. Costs and care hours still make life hard for parents who work shifts.',
        'One father says an extra hour of childcare in the evening would let him take a course without asking his parents to cover every class.'],
      ['Childcare is easier to find close to home',
        'Families say it is easier to cover everyday costs and find care while they work. More centres offer hours that suit parents who work shifts.',
        'One couple says a nearby centre with later opening hours has made the biggest difference to their week.']
    ]
  },
  {
    name: 'Health', stories: [
      ['Long clinic queues push some patients to put off care',
        'Evening appointments have become hard to get. People who cannot leave work early often wait until pain or illness gets worse.',
        'A school cleaner says she waited weeks to have a sore knee checked because she could not afford to miss a shift.'],
      ['Clinic waits ease in some estates, while other queues stay long',
        'More residents can get routine care nearby. People in the busiest areas still travel farther or take a morning off to see a doctor.',
        'For one family, a trip to a clinic in another town takes most of the afternoon.'],
      ['More patients get care before small problems become serious',
        'Evening clinics and home visits make it easier for patients to get help early. Families spend fewer afternoons travelling to the hospital for everyday care.',
        'A home nurse helped one grandfather get treatment before an infected cut got any worse.']
    ]
  },
  {
    name: 'Jobs', stories: [
      ['Workers struggle to find steady jobs as old roles disappear',
        'Some shops have cut shifts and some offices need fewer workers for tasks now done by computers. Courses are full or hard to attend at short notice.',
        'A delivery worker says he can find an odd shift, but never knows how much he will earn the following week.'],
      ['New jobs open, but evening training is still out of reach for some',
        'Some workers have used short courses to move into steadier jobs. Others face a choice between losing paid hours and taking a course.',
        'One shop worker can only attend on Sundays and is still waiting for a suitable class.'],
      ['More workers move into steady jobs as workplaces change',
        'Workers are finding courses linked to real job openings. Some businesses kept people on in hard times and helped them learn new tasks.',
        'A former café worker now trains new staff to use the café’s ordering system and help customers who get stuck.']
    ]
  }
];

export function makeEdition(result) {
  const values = [result.savings, result.scores[2], result.scores[0], result.scores[1]];
  return desks.map(({ name, stories }, index) => {
    const value = values[index];
    const tier = index === 0 ? reservesTier(value) : wellbeingTier(value);
    const label = index === 0 ? `${value} ${value === 1 ? 'coin' : 'coins'}` : wellbeing[tier];
    const [headline, lead, detail] = stories[tier];
    return { name, label, tier, headline, lead, detail };
  }).sort((a, b) => a.tier - b.tier);
}
