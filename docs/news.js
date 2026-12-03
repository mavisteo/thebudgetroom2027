const desks = [
  {
    name: 'Reserves', unit: 'credits', bands: [12, 35], stories: [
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
    name: 'Families', unit: 'points', bands: [11, 18], stories: [
      ['Birth rate falls as families struggle with bills and childcare',
        'More couples are putting off having children or deciding to have fewer. In one estate, a preschool has closed a class because fewer babies have been born in recent years.',
        'A parent who works late says that childcare takes up much of her pay. Her family is finding it hard to cover food and electricity too.'],
      ['Some parents find help while others still put family plans on hold',
        'Support has made it easier for some families to pay their bills or find care. Costs and care hours still make life hard for parents who work shifts.',
        'One father says an extra hour of childcare in the evening would let him take a course without asking his parents to cover every class.'],
      ['Childcare gets easier and more families feel ready for a child',
        'Families say it is easier to cover everyday costs and find care while they work. In this version of Singapore, more parents who hoped for another child feel able to plan for one.',
        'One couple says a nearby centre with later opening hours has made the biggest difference to their week.']
    ]
  },
  {
    name: 'Health', unit: 'points', bands: [11, 18], stories: [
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
    name: 'Jobs', unit: 'points', bands: [11, 18], stories: [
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
  },
  {
    name: 'Community', unit: 'points', bands: [10, 15], stories: [
      ['Neighbourhood volunteers struggle to meet rising demand for help',
        'Food cupboards are emptying faster and some community activities have closed. It is harder for neighbours to get to know each other or hear who needs help.',
        'A volunteer says more seniors are calling for someone to walk with them to an appointment, but the group has too few people to cover every call.'],
      ['Neighbourhood help grows, but depends on where people live',
        'Some estates have regular activities and neighbours who check in. Other estates have fewer volunteers and less help within walking distance.',
        'Two friends of the same age live a few bus stops apart, but only one has somewhere nearby to spend an afternoon with others.'],
      ['Neighbours build stronger support networks close to home',
        'Shops, volunteers and local groups are finding it easier to keep services going. Older residents and families have more places nearby to meet and get help.',
        'At one centre, students help seniors use their phones after school and hear how the estate has changed over the years.']
    ]
  }
];

export function makeEdition(result) {
  const values = [result.savings, result.scores[2], result.scores[0], result.scores[1], result.scores[3]];
  return desks.map(({ name, unit, bands, stories }, index) => {
    const value = values[index];
    const tier = value < bands[0] ? 0 : value < bands[1] ? 1 : 2;
    const [headline, lead, detail] = stories[tier];
    return { name, unit, value, tier, headline, lead, detail };
  }).sort((a, b) => a.tier - b.tier);
}
