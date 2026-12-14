const result = (delta, government, person, sacrifice, reason, later) => ({
  delta, government, person, sacrifice, reason, later
});

export const rounds = [
  {
    title: 'A virus closes shops',
    context: 'A virus is spreading. The clinic near your block gets busier while the café next door gets quieter.',
    question: 'Who needs extra help first?',
    history: 'In 2020, Singapore used several budgets to respond to COVID-19. It drew on money it had saved to support healthcare, workers and businesses.',
    sources: [
      ['MOF · Budget 2020', 'https://www.mof.gov.sg/budget-archives/budget-2020/'],
      ['MOF · What are the reserves used for?', 'https://www.mof.gov.sg/policies/reserves/what-are-the-reserves-used-for/']
    ],
    cast: [
      { name: 'Fei', problem: 'Fei has a fever and the clinic has a long queue.', help: 'Extra clinic staff and evening appointments' },
      { name: 'Ravi', problem: 'Ravi’s café cuts his shifts because fewer people eat out.', help: 'Help cafés keep workers on' },
      { name: 'Mei’s mum', problem: 'Mei’s mum earns less and has a power bill due.', help: 'Help with groceries and power bills' }
    ],
    outcomes: [
      [
        result(-3, 'Keeps usual clinic hours.', 'Fei waits two days and misses school.', 'One of Mum’s paid shifts.', 'Care takes longer.', 'Fei’s mum has less paid leave left for later appointments.'),
        result(1, 'Adds one evening clinic.', 'Fei gets seen tomorrow and misses school today.', 'Half of Mum’s shift.', 'The wait is shorter.', 'Fei’s mum still has some paid leave for later appointments.'),
        result(3, 'Adds nurses for evenings.', 'Fei gets seen tonight.', 'Mum’s evening plans.', 'Extra slots give faster care.', 'Fei’s mum keeps her paid leave for later appointments.')
      ],
      [
        result(-3, 'Gives cafés no wage help.', 'Ravi loses several shifts.', 'His daughter’s piano lessons.', 'Several paid shifts are lost.', 'Ravi still has fewer regular shifts. His daughter’s piano lessons stay on hold.'),
        result(0, 'Covers part of café wages.', 'Ravi regains one shift but still earns less.', 'Piano lessons for a term.', 'His hours stay low.', 'Ravi has one more regular shift. His family still watches its spending.'),
        result(3, 'Covers more café wages.', 'Ravi keeps his usual shifts.', 'A restaurant meal.', 'Wage help protects his hours.', 'Ravi keeps his regular pay. His daughter stays in piano class.')
      ],
      [
        result(-3, 'Adds no bill help.', 'Mei’s mum uses trip savings for electricity.', 'Mei’s school trip.', 'An essential bill uses savings.', 'Mei’s family has less set aside for the next school expense.'),
        result(1, 'Gives grocery vouchers.', 'Mei’s mum spends less on groceries but still faces the power bill.', 'Part of the trip savings.', 'Vouchers cover part of the shortfall.', 'Mei goes on the trip. Her family has less set aside for school expenses.'),
        result(2, 'Helps with groceries and electricity.', 'Mei’s mum covers both and keeps the trip savings.', 'A meal out for now.', 'Help covers both costs.', 'Mei goes on the trip. Her mum still has money set aside for other school expenses.')
      ]
    ]
  },
  {
    title: 'Why did lunch get more expensive?',
    context: 'Chicken rice costs more at the hawker centre. Stalls and families are also getting higher electricity bills.',
    question: 'Who should get help while prices are high?',
    history: 'In 2022, the war in Ukraine added to global food and energy costs. Singapore gave households help with higher prices.',
    sources: [
      ['MAS · Why inflation was high in 2022', 'https://www.mas.gov.sg/monetary-policy/economics-edu-inflation/inflation/inflation-was-high-in-2022'],
      ['MOF · Household support in 2023', 'https://www.mof.gov.sg/news-resources/newsroom/2-9-million-adult-singaporeans-to-receive-assurance-package-ap-support-in-december-2023/']
    ],
    cast: [
      { name: 'Mr Tan', problem: 'Mr Tan’s medicine and regular check-ups are harder to pay for.', help: 'Lower the cost of medicines and clinic visits' },
      { name: 'Aunty Lian', problem: 'The old fridge at Aunty Lian’s hawker stall costs more to run.', help: 'Help small shops repair or replace costly equipment' },
      { name: 'Nur', problem: 'Nur’s parents need to pay a higher power bill.', help: 'Take money off household power and grocery bills' }
    ],
    outcomes: [
      [
        result(-2, 'Adds no clinic discounts.', 'Mr Tan pays for medicine but postpones a check-up.', 'His new glasses for now.', 'Higher costs delay care.', 'Mr Tan is still waiting to book the check-up he put off.'),
        result(1, 'Lowers medicine costs.', 'Mr Tan keeps taking medicine, but the check-up fee stays the same.', 'His new glasses for now.', 'Medicine is easier to afford.', 'Mr Tan has kept up with his medicine. He still needs the check-up.'),
        result(2, 'Lowers medicine and check-up fees.', 'Mr Tan can afford both.', 'The pricier pair of glasses.', 'Help covers both parts of care.', 'Mr Tan can keep going for his regular check-ups.')
      ],
      [
        result(-2, 'Gives stalls no equipment help.', 'Aunty Lian cuts Saturday hours.', 'The usual birthday dinner out.', 'Higher bills cut trading hours.', 'Aunty Lian’s stall earns less on Saturdays. Her family still puts off replacing the fridge.'),
        result(0, 'Helps pay for a fridge repair.', 'Aunty Lian’s fridge cools properly but still uses lots of power.', 'Some meals out.', 'High bills persist.', 'Aunty Lian keeps the stall open on Saturdays. Electricity still takes a large share of its earnings.'),
        result(3, 'Helps replace the fridge.', 'Aunty Lian lowers bills and keeps Saturday hours.', 'A day off for installation.', 'Lower bills protect stall income.', 'Aunty Lian uses some of the electricity savings to take her grandson out for his birthday.')
      ],
      [
        result(-2, 'Adds no household discounts.', 'Nur’s parents use lesson money for the power bill.', 'Weekend tuition.', 'The bill takes up tuition money.', 'Nur studies at home. Her family still pays the full power bill.'),
        result(1, 'Cuts part of the power bill.', 'Nur’s parents can pay for some tuition but still face higher bills.', 'Every second lesson.', 'Nur keeps some lessons.', 'Nur goes to tuition every other week. Her parents still plan for higher bills.'),
        result(3, 'Lowers power and grocery bills.', 'Nur keeps weekly tuition.', 'Weekend restaurant meals.', 'Lower bills make room for lessons.', 'Nur keeps attending tuition. Her family can plan for its bills again.')
      ]
    ]
  },
  {
    title: 'Grandpa needs more help',
    context: 'More seniors need care near home. Families and care centres are finding it hard to cover all the hours.',
    question: 'How can the government help seniors and their families?',
    history: 'Singapore announced Age Well SG in 2023. The programme helps seniors stay active, stay connected and get care in their neighbourhoods.',
    sources: [
      ['MOH · Ageing in the community', 'https://www.moh.gov.sg/ageing-well/ageing-in-the-community/'],
      ['Age Well SG · About the programme', 'https://www.agewellsg.gov.sg/about/']
    ],
    cast: [
      { name: 'Sara’s grandpa', problem: 'Sara’s grandpa needs health checks but relies on family for clinic trips.', help: 'More home visits from nurses' },
      { name: 'Jia', problem: 'Jia’s shop cuts her hours. She wants to train as a care worker.', help: 'Train and hire care workers' },
      { name: 'Uncle Rahim’s son', problem: 'Uncle Rahim needs daytime care. His son keeps taking leave to help.', help: 'Pay for short breaks for family carers' }
    ],
    outcomes: [
      [
        result(-3, 'Adds no home visits.', 'Sara’s grandpa waits for a clinic trip.', 'Another paid afternoon for Mum.', 'Travel makes checks harder.', 'Sara’s grandpa still needs someone to take time off for clinic visits.'),
        result(1, 'Pays for monthly home visits.', 'A nurse checks Grandpa’s cut. Other visits stay at the clinic.', 'One afternoon for Mum.', 'One check moves closer.', 'Sara’s grandpa gets a regular check at home. His family still plans some clinic trips.'),
        result(3, 'Pays for regular home visits.', 'A nurse checks Grandpa’s cut early and follows up.', 'Mum’s lunch break for the visit.', 'Follow-up care is easier.', 'Sara’s grandpa gets follow-up care at home. Mum takes less time off work.')
      ],
      [
        result(-3, 'Adds no training places.', 'Jia stays on reduced shop hours.', 'Appliance savings to pay bills.', 'Training delays keep hours low.', 'Jia still has irregular hours while she waits to train.'),
        result(0, 'Funds a basic course.', 'Jia gets weekend care shifts but no weekday role.', 'A new washing machine for now.', 'Steady weekday work remains out of reach.', 'Jia has regular weekend shifts. She still needs more training for a weekday role.'),
        result(2, 'Funds longer training and supports hiring.', 'Jia gets regular weekday work.', 'A short trip while Jia trains.', 'Training leads to steadier work.', 'Jia works near her block and starts replacing the savings she used.')
      ],
      [
        result(-3, 'Adds no daytime care.', 'Uncle Rahim’s son takes unpaid leave to help.', 'Savings to cover bills.', 'Unpaid leave cuts family income.', 'Uncle Rahim’s son still uses leave for care. He has less set aside for family expenses.'),
        result(2, 'Pays for one care afternoon.', 'Uncle Rahim’s son keeps one shift but still needs leave.', 'A trip to Malaysia for now.', 'One care slot protects a shift.', 'Uncle Rahim’s son works on care days. The family still covers other afternoons.'),
        result(3, 'Pays for several care afternoons.', 'Uncle Rahim’s son keeps his usual shifts.', 'An outing to arrange care.', 'Reliable care protects regular work.', 'Uncle Rahim has a routine. His son’s usual pay helps rebuild the family’s savings.')
      ]
    ]
  },
  {
    title: 'A computer can do part of Mum’s job',
    context: 'AI can now answer basic customer questions at an online shop. Some workers will have to learn new tasks.',
    question: 'How should you help people through the change?',
    history: 'Singapore has discussed how to support workers as AI changes jobs. Support includes career advice, training and help moving into new work.',
    sources: [
      ['gov.sg · Supporting workers through the AI transition', 'https://www.gov.sg/explainers/how-singaporean-workers-are-supported-through-the-ai-transition/'],
      ['MOM · Safeguarding jobs amid automation', 'https://www.mom.gov.sg/newsroom/parliament-questions-and-replies/2026/0226-written-answer-to-pq-on-safeguarding-jobs-amid-ai-driven-automation']
    ],
    cast: [
      { name: 'Mira', problem: 'Mira works late checking online orders. Stress makes it hard for her to sleep.', help: 'Make counselling more affordable' },
      { name: 'Adam’s mum', problem: 'Adam’s mum needs to learn new tasks before AI replaces more of her work.', help: 'Pay for training and advice' },
      { name: 'Adam’s little brother', problem: 'Adam’s little brother needs someone to pick him up while Mum is in class.', help: 'Pay for after-school care and pickup' }
    ],
    dependency: 'Mum needs course fees and childcare covered to attend. Some helps with a short course or one pickup. Full offers longer training or three pickups.',
    outcomes: [
      [
        result(-4, 'Adds no affordable counselling.', 'Mira’s sleep difficulties continue. She takes unpaid days.', 'Savings for a replacement fridge.', 'Stress costs Mira paid work.', 'Mira still misses some work. Her family is saving for a replacement fridge.'),
        result(1, 'Funds two low-cost sessions.', 'Mira learns to manage stress but waits for follow-up.', 'A planned day out.', 'Early support eases stress.', 'Mira has ways to manage difficult days. She is still waiting for another counselling session.'),
        result(4, 'Funds regular affordable sessions.', 'Mira gets ongoing help and misses fewer shifts.', 'An outing to attend a session.', 'Ongoing help protects paid work.', 'Mira is working regular shifts again. Her family can rebuild its appliance savings.')
      ]
    ]
  },
  {
    title: 'A week of very hot afternoons',
    context: 'A hot spell makes it harder to work outdoors, get a clinic appointment and keep flats cool.',
    question: 'Where would your extra coins help most during a hot spell?',
    history: 'In 2024, Singapore had one of its warmest years on record. April and July were especially warm.',
    sources: [
      ['Meteorological Service Singapore · Singapore Climate 2024', 'https://www.weather.gov.sg/wp-content/uploads/2025/01/The-Year-in-Numbers-2024.pdf']
    ],
    cast: [
      { name: 'Aisha’s grandpa', problem: 'Aisha’s grandpa feels unwell during the hot spell and needs a clinic appointment.', help: 'Add clinic slots for people affected by the heat' },
      { name: 'Uncle Bala', problem: 'Uncle Bala takes longer breaks during outdoor deliveries and earns less.', help: 'Help pay for cooling breaks for outdoor workers' },
      { name: 'Aisha', problem: 'Aisha struggles to do homework in her warm flat.', help: 'Help households buy fans or pay power bills' }
    ],
    outcomes: [
      [
        result(-3, 'Adds no clinic appointments.', 'Aisha’s grandpa waits for a slot.', 'One of Mum’s paid shifts.', 'Limited slots delay care.', 'Aisha’s family still needs time off when clinic slots are hard to get.'),
        result(0, 'Adds slots on some afternoons.', 'Aisha’s grandpa gets a next-day slot, but none today.', 'Part of Mum’s shift.', 'More slots help. Waits remain.', 'Extra slots help on some days. Aisha’s family still plans around waits.'),
        result(3, 'Funds extra clinic staff.', 'Aisha’s grandpa gets seen that afternoon.', 'Mum’s afternoon plans.', 'Extra staff make same-day care possible.', 'Aisha’s grandpa can be seen sooner on the busiest hot days.')
      ],
      [
        result(-3, 'Adds no paid break funding.', 'Uncle Bala makes fewer deliveries while resting.', 'Savings to cover bills.', 'Necessary breaks cut pay.', 'Uncle Bala earns less on hot days and has less saved for other expenses.'),
        result(2, 'Funds breaks on longer shifts.', 'Uncle Bala keeps more pay, but short shifts stay uncovered.', 'A planned trip for now.', 'Break funding protects some pay.', 'Uncle Bala’s pay is steadier on long shifts. It still varies on other hot days.'),
        result(3, 'Funds breaks across shifts.', 'Uncle Bala can rest and earn his usual pay.', 'An outing while his route changes.', 'Paid breaks protect usual pay.', 'Uncle Bala keeps his regular income across hot weeks.')
      ],
      [
        result(-3, 'Adds no fan or bill help.', 'Aisha’s family puts off buying a fan.', 'Swimming lessons to pay electricity bills.', 'Power costs crowd out other spending.', 'Aisha still does homework in the cooler corner. Swimming lessons stay on hold.'),
        result(1, 'Helps with electricity bills.', 'Aisha runs the old fan more often but cannot replace it yet.', 'Swimming lessons for a term.', 'Bill help makes cooling cheaper.', 'Aisha is more comfortable some evenings. Her family is still saving for a new fan.'),
        result(3, 'Helps buy fans and pay power bills.', 'Aisha has a cooler place for homework.', 'A meal out for now.', 'Help covers the fan and its use.', 'Aisha keeps her homework routine through hot afternoons.')
      ]
    ]
  }
];

const training = ['Offers no course help.', 'Helps pay for a short course.', 'Funds longer training and a daytime adviser.'];
const childcare = ['Adds no pickup cover.', 'Covers one class-day pickup.', 'Covers three afternoon pickups.'];

function linked(level, government, detail) {
  const [delta, person, sacrifice, reason, later] = detail;
  return result(delta, government[level], person, sacrifice, reason, later);
}

// Keys are Jobs and Families levels, in that order. Full funding for both requires reserves.
const aiOutcomes = {
  '2,2': [
    [4, 'Mum completes longer training and keeps her usual shifts.', 'Two evenings together during training.', 'Care makes training possible.', 'Adam’s mum handles complex orders and keeps her regular hours.'],
    [3, 'Three pickups let Mum train and take extra shifts.', 'Some weekday dinners together.', 'Care covers class and work.', 'Adam’s brother has care three afternoons a week. Mum can plan her shifts.']
  ],
  '0,0': [
    [-4, 'AI takes over much of Mum’s work. She loses her job.', 'A replacement fridge for now.', 'Mum loses paid work.', 'Adam’s mum is looking for work she can do around pickup.'],
    [-4, 'Mum collects her younger son. Her pay stops.', 'His swimming lessons.', 'No cover and lost pay strain plans.', 'Adam’s little brother still has no extra pickup cover. Swimming lessons stay on hold.']
  ],
  '0,1': [
    [-3, 'Mum cannot afford the course and loses several shifts.', 'A replacement fridge for now.', 'Training costs and shift cuts hurt.', 'Adam’s mum is still on reduced shifts because she has yet to train.'],
    [-1, 'Mum gets one pickup covered but handles the others.', 'Swimming lessons for a term.', 'One pickup helps. Pay still falls.', 'Adam’s little brother has one pickup covered each week. Mum handles the others.']
  ],
  '0,2': [
    [-2, 'Mum cannot afford training. She loses regular hours and takes occasional extra shifts.', 'Restaurant meals.', 'Regular hours still fall.', 'Adam’s mum has fewer regular shifts. Extra care lets her take paid work when it is offered.'],
    [2, 'Adam’s brother gets three afternoons of care and keeps swimming.', 'A short trip for now.', 'Reliable pickups ease the routine.', 'Adam’s little brother has three regular pickups. His family uses those days to take on work.']
  ],
  '1,0': [
    [-2, 'Pickup blocks class. Practice sheets save some tasks, but Mum loses shifts.', 'A replacement fridge for now.', 'Pickup still blocks the course.', 'Adam’s mum practises at home. She still has fewer shifts and no regular cover for pickup.'],
    [-3, 'Mum still does every pickup and earns less.', 'A term of swimming lessons.', 'Uncovered pickups and lower pay limit choices.', 'Adam’s little brother still needs Mum at pickup. His swimming lessons are on hold.']
  ],
  '1,1': [
    [1, 'Mum attends the short course, learns new tasks and keeps her job.', 'A weekly evening together.', 'Training protects her job.', 'Adam’s mum handles more kinds of orders. She keeps her job and works around pickups on other days.'],
    [1, 'Adam’s brother gets class-day care. Mum covers other pickups.', 'An extra evening shift.', 'One pickup is solved.', 'Adam’s little brother still needs family cover on other days. The class-day slot let Mum train.']
  ],
  '1,2': [
    [2, 'Mum learns new tasks in class and keeps her job. Extra care opens shifts.', 'A birthday dinner.', 'Training and care protect work.', 'Adam’s mum keeps her job and works more regular hours.'],
    [3, 'Adam’s brother gets three covered pickups and can keep swimming.', 'A weekday meal together during training.', 'Three pickups make care predictable.', 'Adam’s little brother has a regular after-school routine. His family can plan shifts around it.']
  ],
  '2,0': [
    [-1, 'Pickup blocks class. Advice helps Mum keep duties, but a shift goes.', 'A short trip for now.', 'One shift still goes.', 'Adam’s mum still works at the shop on reduced hours. She has yet to attend the course.'],
    [-2, 'Mum still does each pickup. One fewer paid shift reduces spending money.', 'Sunday outings for now.', 'Pickup is uncovered. Pay falls.', 'Adam’s little brother still relies on Mum for pickup. The family keeps its outings low-cost.']
  ],
  '2,1': [
    [3, 'Mum takes longer training, learns more tasks and keeps her usual shifts.', 'A weekly evening together.', 'Longer training protects regular work.', 'Adam’s mum now handles difficult customer cases and keeps her usual hours. Class-day care helped her finish.'],
    [2, 'Adam’s brother gets class-day care. Mum still handles other pickups.', 'Extra shifts on those days.', 'Class-day care helps protect pay.', 'Adam’s little brother has cover on class day. His family still handles the other afternoons.']
  ]
};

export function resolveRound(index, levels) {
  const round = rounds[index];
  if (!round.dependency) return levels.map((level, i) => round.outcomes[i][level]);
  const [health, jobs, families] = levels;
  const [work, care] = aiOutcomes[[jobs, families].join(',')];
  return [round.outcomes[0][health], linked(jobs, training, work), linked(families, childcare, care)];
}
