export const STAGES = [
  { key: 'law', title: 'Law' },
  { key: 'location', title: 'Location' },
  { key: 'people', title: 'People' },
  { key: 'hiring', title: 'Hiring' },
];

export const INTRO = `Starting a business is less about having a great idea and more about putting the right pieces in the right order. Most first-time founders begin with the product, then discover months later that the legal structure is wrong, the location costs too much, or the team they need does not exist in their city. Kno U Kno walks you through the four stages that decide whether a business survives its first two years: law, location, people, and hiring. Work through them in order. Each stage builds on the one before it.

Stage 1: Law. Before you sell anything, decide what kind of legal entity you are. A sole proprietorship is the simplest, but it leaves your personal assets exposed to business debts. A limited liability company separates your personal money from the business and is common for small companies. A corporation adds formal structure and is usually needed when you plan to raise outside investment. Your choice affects taxes, paperwork, and who can own shares. Next, register the business name, obtain a tax identification number, and check which licenses your industry requires. Many businesses fail here not because the idea was bad, but because they sold before they were allowed to.

Stage 2: Location. Location is more than an address. For a physical business, it decides who walks in, what you pay in rent, and which competitors sit next door. For an online business, location decides where your tax obligations sit, where you can hire, and which rules apply to your customers. Study your customers first. Find out where they already spend money, how far they travel, and what they expect when they arrive. Then compare the costs: rent, utilities, insurance, local taxes, and the time it takes to reach the site. A cheap space that nobody can reach is expensive.

Stage 3: People. Before you hire anyone, you need to know who you serve and who you are. Describe your ideal customer in plain terms: their daily routine, their problem, and what they will pay to solve it. Then look at the people who will build the business with you: partners, advisors, suppliers, and mentors. A good partner brings something you lack, such as money, skill, or access. Write down the roles that must be filled and who will fill them. The people who come to your business are part of the business too. Their first experience decides whether they return and whether they tell others.

Stage 4: Hiring. Hiring is the point where the business stops being an idea and becomes a team. Hire for the work that must be done this month, not for the company you hope to be in five years. Write a clear job description with the tasks, the results expected, and the pay. Test for skill with real tasks rather than interviews alone. Check references and confirm work eligibility before the start date. Put every hire on a written agreement, and set review dates at 30, 60, and 90 days. A wrong hire costs more than a slow hire, so take your time with the first five people.

How to use this course. You will see one question at a time. Each question asks about the same idea from a different angle, so the answer is not a quiz score. Read the example first. The example restates the question so you can see what it is really asking. Then write your own answer in your own words. Your answers are saved so you can return to them, print them, and use them when you plan. There are no wrong answers here, only answers that are specific enough to act on.

Take your time and be specific. Name the number, the place, the person, or the date. Vague answers produce vague plans. When you finish a stage, read your answers from start to finish. If a later answer contradicts an earlier one, go back and fix the earlier one. A business plan is not a set of separate pieces. It is one story that must hold together from the law to the first hire.`;

export const QUESTIONS = [
  {
    key: 'law-1',
    stage: 'law',
    text: 'If your business were sued tomorrow for a debt it could not pay, what could a court take from you personally, and which decisions you have already made would cause that?',
    example: 'Suppose a supplier wins a judgment against your company. Which of your belongings are protected, and which ones can they reach?',
  },
  {
    key: 'law-2',
    stage: 'law',
    text: 'Which legal structure would let you take money from outside investors without giving up control of daily decisions, and what exactly would you give up to get that money?',
    example: 'If an investor buys a share of your company, what happens to your vote on the next big decision?',
  },
  {
    key: 'law-3',
    stage: 'law',
    text: 'Which licenses, permits, or registrations must be active before your first sale, and what happens to any money you collect before they are approved?',
    example: 'Can you legally accept a deposit from a customer before your business license has been issued?',
  },
  {
    key: 'location-1',
    stage: 'location',
    text: 'Where does your first paying customer spend money today on the problem you solve, and how many minutes is it from that place to yours?',
    example: 'If your customer would drive past a competitor to reach you, what does that tell you about where you should be?',
  },
  {
    key: 'location-2',
    stage: 'location',
    text: 'What does this location cost each month once rent, utilities, insurance, and local taxes are counted, and how many paying customers per day does it need to break even?',
    example: 'How many sales a day must you make before the rent is covered and you earn anything?',
  },
  {
    key: 'location-3',
    stage: 'location',
    text: 'Which local rules (zoning, signage, opening hours, or data storage rules for online work) could stop you from operating there, and when would you find out about them?',
    example: 'Is the building you are considering zoned for your type of business, and has anyone at the city confirmed it in writing?',
  },
  {
    key: 'people-1',
    stage: 'people',
    text: 'Describe the one customer who would be most upset if your business disappeared. What do they do before they find you, and what do they say after they buy?',
    example: 'Who loses sleep over the problem you solve, and what do they try before they ever call you?',
  },
  {
    key: 'people-2',
    stage: 'people',
    text: 'Name three people outside your family you would ask for money, a contract, or a referral, and state what each one would need from you before saying yes.',
    example: 'Who could open a door for you that you cannot open yourself, and what would they need to see before they walked through it with you?',
  },
  {
    key: 'people-3',
    stage: 'people',
    text: 'Which skill or resource do you not have yet, and who in your network already has it and would trade it for something you can offer?',
    example: 'If you cannot build the product yourself, who could you give a share of revenue to in exchange for building it?',
  },
  {
    key: 'hiring-1',
    stage: 'hiring',
    text: 'What is the first task you would pay someone to do every week, and how would you know within 30 days that they did it well?',
    example: 'If you hired someone tomorrow, what would you hand them on day one, and how would you judge their work by the end of the month?',
  },
  {
    key: 'hiring-2',
    stage: 'hiring',
    text: 'What would a candidate have to prove in a one-hour paid test to show they can do the job, and what would you pay them for taking it?',
    example: 'Instead of asking what someone has done before, what could you ask them to do in front of you?',
  },
  {
    key: 'hiring-3',
    stage: 'hiring',
    text: 'If your best hire quit next month, which process, login, or relationship would leave with them, and what would you do this week to prevent that loss?',
    example: 'Who else knows how to do the work, and is the way it gets done written down anywhere?',
  },
];
