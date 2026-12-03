const previousPriorities = [
  { id: 'health', label: 'Healthcare', glyph: '+', color: 'health' },
  { id: 'jobs', label: 'Jobs', glyph: '↗', color: 'jobs' },
  { id: 'families', label: 'Families', glyph: '♥', color: 'families' },
  { id: 'community', label: 'Broad support', glyph: '✳', color: 'community' },
  { id: 'save', label: 'Save for later', glyph: '◈', color: 'save' }
];

export const priorities = previousPriorities.filter(priority => priority.id !== 'community');

export const indicators = ['Health', 'Jobs', 'Families', 'Community'];

export const cycles = [
  {
    title: 'A virus closes shops',
    anchor: 'Singapore’s COVID-19 response · 2020',
    context: 'A new virus is spreading. Your friend Fei has a fever. The queue at the clinic goes past the door. Next door, the café is so quiet that Fei’s dad has been told to work fewer hours. His family still has rent and food to pay for.',
    question: 'Where should the government send extra help first?',
    history: 'In 2020, Singapore announced several Budgets to respond to COVID-19. It used some Past Reserves to pay for health measures and support people and businesses.',
    sources: [
      ['MOF · Budget 2020', 'https://www.mof.gov.sg/budget-archives/budget-2020/'],
      ['MOF · What are the reserves used for?', 'https://www.mof.gov.sg/policies/reserves/what-are-the-reserves-used-for/']
    ],
    revenue: 98, services: 77,
    options: [
      ['Help clinics see more patients', 'Pay for extra clinic staff and evening appointments in busy areas.',
        "The budget pays for extra staff at busy clinics. The extra staff let clinics open later and see more patients.",
        "Fei has a fever after dinner. The budget pays nurses to work extra hours at her neighbourhood clinic. Fei sees a nurse that evening instead of waiting until morning.",
        "The budget spends the extra money on clinic staff. Workers who lose shifts still have less pay.",
        "Lina works at a café and has fewer shifts. The budget pays for extra clinic hours. It gives her no help with lost pay. To spend less, her family swaps its Sunday restaurant meal for dinner at the hawker centre.", 28, [5, -1, 0, 1]],
      ['Keep people in their jobs', 'Help businesses pay wages so they can keep workers on during quiet months.',
        "The budget helps businesses pay their workers. More hawkers and cafés can keep staff when business slows.",
        "Ravi works at a café and has fewer shifts when business slows. The budget helps the café pay its staff. The owner gives Ravi his usual shifts again. With his usual pay, Ravi can continue paying for his daughter’s piano lessons.",
        "The budget helps employers keep workers. Clinics still have long queues because this policy adds no clinic staff.",
        "Asha takes her son to the clinic after work. The budget helps employers pay wages. This policy adds no clinic staff. With the same number of nurses on duty, Asha and her son wait over an hour.", 29, [-1, 5, 1, 0]],
      ['Help families pay for essentials', 'Give households that lose income money for food, rent and other basic needs.',
        "The budget gives money to families with lower pay. They can use it for groceries and household bills.",
        "Mei’s mum has fewer shifts and needs help with the power bill. The budget gives families with lower pay money for groceries and bills. Mei’s mum pays the bill and keeps enough for the week’s groceries.",
        "The budget helps families pay bills. Shops that still have few customers may cut staff hours.",
        "Maya works at a coffee shop with fewer customers. The budget gives cash to families with lower pay. It gives the shop no help to pay staff. The owner cuts Maya’s Saturday shift, so she packs lunch from home to spend less.", 25, [0, -1, 5, 1]],
      ['Share help across the community', 'Share the money among clinics, wage support and grocery vouchers.',
        "The budget shares money between clinics, employers and families. Families get grocery vouchers as part of this help.",
        "Jia’s mum wants to spend less at the supermarket. The budget gives her family a grocery voucher. She uses it to buy rice and eggs and sets the savings aside for school supplies.",
        "The budget shares help across several needs. A grocery voucher covers some shopping, and people who lose work may still have less pay.",
        "Joel loses all his shifts at the café. The budget gives him a grocery voucher and helps firms keep their current staff. Joel still has less pay, so he puts off buying new glasses.", 27, [2, 2, 2, 2]],
      ['Keep money ready for another wave', 'Keep most of the extra money aside and send urgent help to the busiest clinics.',
        "The budget gives urgent help to the busiest clinics. It saves the rest in case the virus spreads again.",
        "Nurse Farah works at a busy clinic. The budget pays for extra staff at the busiest clinics and saves the rest for another wave. An extra nurse joins her team, so they see more patients before closing.",
        "The budget gives extra staff to the busiest clinics. Other clinics still have long waits.",
        "Nurse Devi works at a clinic with long waits. The budget sends extra staff to the busiest clinics and saves the rest. Her clinic gets no extra staff, so she moves Uncle Lim’s appointment to next week. His daughter takes another afternoon off to go with him.", 8, [2, -1, -1, 0]]
    ]
  },
  {
    title: 'Why did lunch get more expensive?',
    anchor: 'Singapore’s energy and price pressures · 2022–23',
    context: 'At the hawker centre, your usual chicken rice costs more. The stallholder says electricity for her fridge and fuel for deliveries have both gone up. At home, your family opens the power bill and wonders what to cut back on.',
    question: 'How can the country cope while bills are high?',
    history: 'In 2022, the war in Ukraine added to global food and energy price pressures. Singapore provided household relief, and in 2023 it added support through the Assurance Package.',
    sources: [
      ['MAS · Why inflation was high in 2022', 'https://www.mas.gov.sg/monetary-policy/economics-edu-inflation/inflation/inflation-was-high-in-2022'],
      ['MOF · Assurance Package support in 2023', 'https://www.mof.gov.sg/news-resources/newsroom/2-9-million-adult-singaporeans-to-receive-assurance-package-ap-support-in-december-2023/']
    ],
    revenue: 102, services: 80,
    options: [
      ['Keep care affordable', 'Cover part of the cost of medicines and clinic visits for people who struggle to pay.',
        "The budget pays part of the cost of clinic visits and medicine. Patients can keep getting care as prices rise.",
        "Mr Tan takes medicine regularly and faces a higher power bill. The budget pays part of his medicine and clinic costs. He collects his medicine at the polyclinic and still has money for lunch at the kopitiam.",
        "The budget lowers healthcare costs. Shops and families still face higher electricity bills.",
        "Aunty Salmah runs a noodle stall and pays more for electricity. The budget lowers clinic costs, so her stall gets no help with its higher power bill. She raises the price of her noodle soup to cover the extra cost.", 25, [5, 0, 1, -1]],
      ['Help businesses cut power bills', 'Help small shops buy energy-saving equipment, so running the business costs less.',
        "The budget helps shops buy equipment that uses less electricity. Lower bills help shop owners keep their workers.",
        "Aunty Lian’s old fridge uses too much electricity and barely keeps food cold. The budget pays part of the cost of a new fridge that uses less electricity. Her lower power bills let her take her grandson to a nice restaurant for his birthday.",
        "The budget helps shops cut electricity costs. Families still have to pay their higher power bills.",
        "Nur’s family pays more for electricity at home. The budget helps shops buy equipment that uses less electricity. It gives her family no help with its power bill. Nur’s parents pause her weekend tuition for a term to pay the higher bill.", 27, [0, 5, -1, 1]],
      ['Lower household bills', 'Give bigger electricity and grocery rebates to households that need them most.',
        "The budget takes money off power bills for families who need help. It also helps them pay for groceries.",
        "Aira’s dad faces a higher power bill this month. The budget gives his family a rebate, which takes money off the bill. He uses the savings to buy Aira new school shoes.",
        "The budget lowers bills for families. Small shops still have high running costs.",
        "Mr Ong runs a shop with a freezer that costs more to run. The budget helps families with their bills, so his shop gets no help with electricity. He closes an hour earlier to cut costs. His assistant loses an hour of pay each day.", 28, [1, -1, 5, 0]],
      ['Spread relief across the country', 'Offer smaller household rebates, help some small shops and support community meals.',
        "The budget helps families with bills and gives small shops some support. It also pays for more community meals.",
        "Nadia’s dad faces a higher power bill. The budget gives households a small rebate, which takes money off the bill. He uses it to pay part of the bill when it arrives.",
        "The budget gives families small rebates because the money also goes to shops and community meals. Bills can still be high.",
        "Nadia’s dad has a large power bill. The budget gives households a small rebate because it also helps shops and pays for community meals. He uses money set aside for their day trip to pay the rest.", 29, [1, 2, 2, 3]],
      ['Keep room for another price jump', 'Give short-term help to households in the most difficulty and keep the rest aside.',
        "The budget gives short-term help to families who struggle to pay bills. It saves the rest in case prices rise again.",
        "Siti’s mum has an overdue power bill. The budget gives short-term help to households with unpaid bills like hers. She pays the bill and can still top up Siti’s card for bus rides to school.",
        "The budget saves most of the money and helps some families now. Hawkers who face higher bills may raise prices.",
        "Hafiz buys chicken rice at the hawker centre. The budget saves most of its money, so the stall gets no help with its power bill. The stallholder raises the price of chicken rice to cover her higher bill. Hafiz brings lunch from home on some days to spend less.", 9, [0, -1, 2, -1]]
    ]
  },
  {
    title: 'Grandpa needs more help',
    anchor: 'Singapore’s ageing population · 2023–25',
    context: 'Your friend Sara’s grandpa wants to stay in his own flat near his friends. But he needs help getting to the clinic. There’s a wait for a care worker, so Sara’s mum keeps leaving work early to help him. Many other families face the same problem.',
    question: 'What would help seniors and the people who care for them?',
    history: 'Singapore announced Age Well SG in 2023. The programme helps seniors stay active, stay connected to others and receive care in their neighbourhoods.',
    sources: [
      ['MOH · Ageing in the community', 'https://www.moh.gov.sg/ageing-well/ageing-in-the-community/'],
      ['Age Well SG · About the programme', 'https://www.agewellsg.gov.sg/about/']
    ],
    revenue: 107, services: 84,
    options: [
      ['Bring more care closer to home', 'Fund more nurses to visit seniors at home and run check-ups nearby.',
        "The budget pays for more home visits and check-ups. Nurses can find health problems earlier.",
        "Sara’s grandpa has a cut on his ankle. The budget pays for more nurses to visit seniors at home. A nurse sees the cut at his flat and helps him get it treated early.",
        "The budget pays for short nursing visits. Some seniors need help for much of the day.",
        "Mr Goh needs help moving around his flat. The budget pays for short nursing visits, so a nurse checks his blood pressure and leaves. Later, his daughter leaves work early to help him move around.", 30, [5, 0, 2, -1]],
      ['Train more care workers', 'Pay for training and help care centres hire people who finish it.',
        "The budget pays to train more care workers. Care centres can serve more seniors when they hire the new workers.",
        "Jia works in a shop and wants to become a care worker. The budget pays for her training. She joins a care centre near her block. With more staff, the centre can open another room for seniors.",
        "The budget pays for training. Some families still need help while the new workers learn.",
        "Mrs Pillai’s mum needs help at home during the day. The budget pays to train more care workers, and the new workers need time to learn. Mrs Pillai asks for shorter shifts so she can help her mum at lunchtime while they wait.", 27, [1, 5, -1, 1]],
      ['Give family carers a break', 'Pay for temporary care so family members can rest, work or attend appointments.',
        "The budget pays for a care worker to help for a few hours. Family carers can rest, work or attend an appointment.",
        "Sara’s mum often leaves work early to care for Grandpa. The budget pays a carer to visit his flat for a few hours. Sara’s mum can finish her Thursday shift while the carer stays with Grandpa.",
        "The budget pays for short visits. Some seniors still need a place where they can get care every day.",
        "Uncle Rahim needs someone to look after him every weekday. The budget pays for a carer to visit for a few hours. His son can shop during the visit. He still waits for a weekday place at the day care centre.", 28, [1, 1, 5, 0]],
      ['Make neighbourhoods easier to age in', 'Share money among local care centres, safer paths and transport to appointments.',
        "The budget pays for safer paths, better transport and local care centres. Seniors can get around more easily.",
        "Mrs Lim wants to walk to the neighbourhood centre. The budget pays for safer paths and better transport. She can walk to the centre and play a game with her friends.",
        "The budget makes neighbourhoods easier to get around. Some seniors still need personal care at home.",
        "Mrs Lim also needs help bathing at home. The budget pays for safer paths, transport and local care centres. It provides no carer for her at home. She still waits for her son to help her bathe safely.", 29, [2, 1, 2, 3]],
      ['Start small and save for more demand', 'Test home visits in a few areas and keep money for when more people need care.',
        "The budget pays for trial home visits in a few estates. It saves money to offer more visits later.",
        "Sara’s grandpa finds clinic trips difficult. The budget tries home visits in a few estates and saves money to offer more later. A nurse visits him at his flat, so he can have a check-up without travelling.",
        "The trial serves a few estates first. Seniors outside those estates still have to wait for home visits.",
        "Mr Lee needs a check-up and lives outside the trial area. The budget pays for home visits in a few estates and saves the rest. Mr Lee’s son still has to swap a shift to take his dad to the polyclinic.", 10, [2, 0, -1, -1]]
    ]
  },
  {
    title: 'A computer can do part of Mum’s job',
    anchor: 'Singapore’s AI transition · 2026',
    context: 'Adam’s mum answers messages for an online shop. Now a computer tool called AI can reply to easy questions. Her boss wants her to learn new tasks, but the evening class starts right when she needs to pick up Adam’s little brother.',
    question: 'How should the government help people through the change?',
    history: 'In 2026, Singapore discussed how to help workers as AI changes jobs. Support includes career advice, skills training and help finding a new job or changing tasks in an existing one.',
    sources: [
      ['gov.sg · Supporting workers through the AI transition', 'https://www.gov.sg/explainers/how-singaporean-workers-are-supported-through-the-ai-transition/'],
      ['MOM · Safeguarding jobs amid AI-driven automation', 'https://www.mom.gov.sg/newsroom/parliament-questions-and-replies/2026/0226-written-answer-to-pq-on-safeguarding-jobs-amid-ai-driven-automation']
    ],
    revenue: 109, services: 87,
    options: [
      ['Help workers and families stay well', 'Expand affordable counselling and train clinic staff to help people dealing with stress.',
        "The budget makes counselling cheaper and trains clinic staff. More workers can get help with stress at work.",
        "Adam’s mum worries about her job as AI starts answering customer messages. The budget makes counselling cheaper, so she can talk to a counsellor. She feels ready to ask her boss which skills she can learn next.",
        "Counselling helps people deal with stress. Some workers still need help paying for a course.",
        "Suresh wants a job at an online shop and needs to learn to check orders handled by AI. The budget makes counselling cheaper. It gives Suresh no help with course fees. He puts off the course until he has enough savings to pay.", 24, [5, -1, 1, 1]],
      ['Build skills and find new roles', 'Fund short courses and help workers move into jobs that use their new skills.',
        "The budget pays for short courses and job advice. Workers can learn new skills and find jobs that use them.",
        "Ben works at a shop that uses AI to answer customers. The budget pays for a short course on checking those replies. Ben spots a refund request the AI misses and helps the customer get their money back.",
        "The budget helps workers take courses. Some parents still need someone to look after their children during class.",
        "Mira wants to take an evening course and needs someone to collect her daughter from childcare. The budget pays for her course. It gives her no help with childcare. She misses her first lesson to collect her daughter.", 30, [0, 5, -1, 2]],
      ['Give families room to retrain', 'Offer childcare and short-term income help while workers train or look for a job.',
        "The budget helps parents pay for childcare and bills. They have more time to take courses or look for work.",
        "Adam’s mum has to leave class early to pick up his little brother. The budget helps pay for childcare while she takes the course. She stays for each lesson and earns her course certificate.",
        "The budget helps parents finish courses. Some still have to wait for a job that uses their new skills.",
        "Li Xuan takes a course to learn new skills for work. The budget helps pay for childcare and bills while she trains. After the course, employers in her area still have few openings for those skills. She uses some savings for bills while she looks for work.", 28, [1, 1, 5, 0]],
      ['Make help available in more places', 'Offer basic AI classes in libraries, job advice at community centres and small training grants.',
        "The budget pays for basic AI classes and job advice in more places. People can get help closer to home.",
        "Kelvin wants to learn how to use AI. The budget pays for basic classes at libraries and job advice at community centres. At his local library, Kelvin learns to use AI to write a simple message.",
        "A short class helps people get started. Some jobs need skills that take more practice.",
        "Kelvin finds a job that asks for more AI skills. The budget pays for basic library classes. It gives him no place in a more advanced course. He asks at the community centre where he can get more practice.", 29, [1, 2, 2, 3]],
      ['Save for bigger changes ahead', 'Test a few job courses and keep money available for new needs as AI changes.',
        "The budget pays for a few trial courses to see what skills shops need. It saves money to offer more courses later.",
        "Nura wants to learn skills local shops need. The budget pays for a few trial courses and saves money to offer more later. At her community club, she learns to check online orders because local shops ask for that skill.",
        "The budget pays for only a few places in the trial. Workers who need a course now may have to wait.",
        "Daniel’s shop starts using software to sort orders, so he loses his shifts. The budget pays for a small trial and saves money for later courses. Daniel joins the waiting list and uses some savings for bills while he waits.", 11, [0, 2, -1, -1]]
    ]
  }
].map(cycle => {
  const records = cycle.options.map(([title, policy, summary, story, tradeoff, tradeoffStory, cost, impact], index) => ({
    ...previousPriorities[index], title, policy, summary, story, tradeoff, tradeoffStory, cost, impact
  }));
  return {
    ...cycle,
    options: records.filter(option => option.id !== 'community').map((option, index) => ({
      ...option, letter: 'ABCD'[index]
    })),
    pastOption: records.find(option => option.id === 'community')
  };
});

export function recordedOption(cycle, id) {
  return id === 'community' ? cycle.pastOption : cycle.options.find(option => option.id === id);
}
