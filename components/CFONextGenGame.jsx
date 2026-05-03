import React, { useState, useMemo } from 'react';

// ============ GAME DATA ============

const PATHS = {
  college: {
    id: 'college',
    name: 'College',
    icon: '🎓',
    color: '#4ECDC4',
    description: 'Higher earning ceiling, but you start with debt.',
    startingDebt: 35000,
    debtAPR: 0.065,
    incomeCurve: { 18: 0, 22: 52000, 26: 68000, 30: 85000, 35: 110000, 40: 135000 },
    happinessStart: 65,
    freedomStart: 40,
    knowledgeStart: 70,
  },
  trade: {
    id: 'trade',
    name: 'Trade School',
    icon: '🔧',
    color: '#FFB84D',
    description: 'Earn early, no degree debt, steady growth.',
    startingDebt: 8000,
    debtAPR: 0.055,
    incomeCurve: { 18: 28000, 20: 45000, 24: 62000, 28: 78000, 33: 95000, 40: 110000 },
    happinessStart: 70,
    freedomStart: 60,
    knowledgeStart: 55,
  },
  entrepreneur: {
    id: 'entrepreneur',
    name: 'Entrepreneur',
    icon: '🚀',
    color: '#A78BFA',
    description: 'High variance. Could be huge, could be brutal.',
    startingDebt: 5000,
    debtAPR: 0.18,
    incomeCurve: { 18: 12000, 21: 30000, 25: 60000, 30: 120000, 35: 180000, 40: 220000 },
    happinessStart: 75,
    freedomStart: 80,
    knowledgeStart: 60,
    variance: 0.4,
  },
};

const EVENTS = {
  college: [
    {
      id: 'c1', age: 19,
      title: 'Spring break invite',
      desc: 'Friends are going to Cancun for $1,200. You have it in cash but it would wipe you out.',
      choices: [
        { label: 'Go all out', cost: 1200, happiness: 15, freedom: -5, lesson: 'Memories matter, but cash cushion shrunk to zero.' },
        { label: 'Go cheap, road trip instead', cost: 300, happiness: 10, freedom: 0, lesson: 'You found the joy without the price tag.' },
        { label: 'Skip it, study for finals', cost: 0, happiness: -5, knowledge: 8, freedom: 5, lesson: 'Discipline now, options later.' },
      ]
    },
    {
      id: 'c2', age: 21,
      title: 'Internship vs. summer job',
      desc: 'Unpaid internship at a top firm, OR $8k summer job at a restaurant.',
      choices: [
        { label: 'Take the internship', cost: 0, income: 0, knowledge: 15, freedom: -5, lesson: 'Investing in future earnings. Resume gold.', futureBoost: 1.15 },
        { label: 'Take the paid job', cost: 0, income: 8000, knowledge: 3, lesson: 'Real money now, but missed network opportunity.' },
        { label: 'Try to do both, part-time each', cost: 0, income: 4000, knowledge: 8, happiness: -10, lesson: 'Burnout city. Some money, some experience, no rest.' },
      ]
    },
    {
      id: 'c3', age: 23,
      title: 'First job offer',
      desc: 'Big city: $65k but high cost of living. Smaller city: $52k, you can save more.',
      choices: [
        { label: 'Big city, big salary', incomeOverride: 65000, costOfLiving: 1.4, happiness: 10, lesson: 'Higher pay, higher burn. Net savings depends on discipline.' },
        { label: 'Smaller city', incomeOverride: 52000, costOfLiving: 0.85, freedom: 10, lesson: 'Less glamorous, more left over each month.' },
        { label: 'Negotiate remote, live anywhere', incomeOverride: 60000, costOfLiving: 0.8, freedom: 15, lesson: 'Best of both worlds. Negotiation pays.', happiness: 5 },
      ]
    },
    {
      id: 'c4', age: 26,
      title: 'Student loan strategy check',
      desc: `Your student loans are sitting there. Aggressive payoff or invest the difference?`,
      choices: [
        { label: 'Aggressive payoff (extra $500/mo)', debtPayment: 6000, lesson: 'Guaranteed 6.5% return. Debt-free faster.' },
        { label: 'Minimum + invest difference', invest: 6000, lesson: 'Higher expected return, more risk. Math says yes.' },
        { label: 'Refinance to lower rate', debtRateNew: 0.045, lesson: 'Reduced interest by 2%. Smart move at any income level.' },
      ]
    },
  ],
  trade: [
    {
      id: 't1', age: 19,
      title: 'First real paycheck',
      desc: 'You earned $3,200 this month. First time seeing taxes take a bite.',
      choices: [
        { label: 'Treat yourself, you earned it', cost: 1500, happiness: 15, lesson: 'Lifestyle creep starts here if you let it.' },
        { label: 'Modest celebration, save the rest', cost: 300, happiness: 8, save: 1200, lesson: 'Reward AND discipline. The pro move.' },
        { label: 'Bank it all, stay focused', save: 1500, happiness: -3, freedom: 5, lesson: 'Your future self is screaming thank you.' },
      ]
    },
    {
      id: 't2', age: 21,
      title: 'Truck or Honda?',
      desc: 'Need a vehicle for work. Lifted truck for $45k, or reliable Honda for $18k.',
      choices: [
        { label: '$45k truck on 7yr loan', debt: 45000, debtAPR: 0.085, happiness: 20, lesson: 'Looks great. Costs $700/mo for 7 years.' },
        { label: '$18k Honda, 4yr loan', debt: 18000, debtAPR: 0.06, happiness: 5, lesson: 'Boring choice, smart choice. $420/mo for 4 years.' },
        { label: '$8k used Honda, cash', cost: 8000, happiness: 0, freedom: 10, lesson: 'No payment ever. Maximum freedom.' },
      ]
    },
    {
      id: 't3', age: 24,
      title: 'Get your own license?',
      desc: 'You can stay an employee at $62k OR get your contractor license and start your own thing. Costs $5k upfront, income volatile year 1.',
      choices: [
        { label: 'Stay employed, steady', incomeOverride: 62000, freedom: -5, lesson: 'Stability has real value, especially with debt.' },
        { label: 'Go independent', cost: 5000, incomeOverride: 75000, freedom: 25, happiness: 10, futureBoost: 1.2, lesson: 'Higher ceiling, more risk. Income jumps long-term.' },
        { label: 'Side hustle while employed', incomeOverride: 70000, happiness: -5, lesson: 'Best of both, but you have no free time.' },
      ]
    },
    {
      id: 't4', age: 27,
      title: 'House hack opportunity',
      desc: 'Friend offers you a fixer-upper duplex at $180k. You live in one unit, rent the other.',
      choices: [
        { label: 'Buy it, house hack', debt: 162000, debtAPR: 0.07, income: 12000, lesson: 'Real estate path activated. Tenant covers most of mortgage.', freedom: 10 },
        { label: 'Buy a normal home for $250k', debt: 225000, debtAPR: 0.07, lesson: 'Standard path. No income from property.' },
        { label: 'Keep renting, invest difference', invest: 8000, freedom: 5, lesson: 'Renting and investing aggressively can beat owning.' },
      ]
    },
  ],
  entrepreneur: [
    {
      id: 'e1', age: 19,
      title: 'Your first business idea',
      desc: 'You have $5k saved. A friend wants to split a $10k investment in their startup. Or you can start your own thing for $2k.',
      choices: [
        { label: 'Invest $5k in friend\'s startup', cost: 5000, eventOutcome: 'risky', lesson: 'High upside, high risk. Could be everything or nothing.' },
        { label: 'Start your own with $2k', cost: 2000, knowledge: 15, freedom: 10, lesson: 'You own 100%. Slower start, full control.' },
        { label: 'Hold cash, wait for better opportunity', save: 5000, knowledge: 5, lesson: 'Patience is a position. Cash is optionality.' },
      ]
    },
    {
      id: 'e2', age: 22,
      title: 'Reality check',
      desc: 'Your business made $30k revenue last year. Profit: $8k. Time spent: 60hr/weeks.',
      choices: [
        { label: 'Double down, raise prices', incomeOverride: 45000, knowledge: 10, lesson: 'You learned: pricing is leverage. Profit jumps.' },
        { label: 'Get a job, run business on the side', incomeOverride: 55000, happiness: -10, freedom: -10, lesson: 'Stable income, exhausted human. Common pivot.' },
        { label: 'Shut it down, learn from it', incomeOverride: 40000, knowledge: 20, happiness: -5, lesson: 'Failure is tuition. Graduates often start better businesses.' },
      ]
    },
    {
      id: 'e3', age: 25,
      title: 'Investor offer',
      desc: 'Someone offers $100k for 30% of your business. Valuation: $333k. You think it\'s worth more.',
      choices: [
        { label: 'Take the money', invest: 100000, lesson: 'Capital unlocks growth, but you gave up a third forever.' },
        { label: 'Negotiate for less equity', invest: 75000, knowledge: 10, lesson: 'You held the line. 20% for $75k. Smart founders negotiate.' },
        { label: 'Bootstrap, no investors', happiness: 5, freedom: 15, futureBoost: 0.85, lesson: 'Slower growth, you own it all. Different game.' },
      ]
    },
    {
      id: 'e4', age: 28,
      title: 'Tax shock',
      desc: 'You made $180k this year. Your accountant says you owe $52k in taxes — you didn\'t plan for this.',
      choices: [
        { label: 'Drain savings to pay it', save: -52000, happiness: -15, knowledge: 15, lesson: 'Brutal lesson. Always set aside 30% as you earn.' },
        { label: 'IRS payment plan + work harder', cost: 5000, debt: 47000, debtAPR: 0.08, lesson: 'Now you\'re earning to pay back the gov. Painful.' },
        { label: 'Hire a real CFO/accountant ASAP', cost: 8000, knowledge: 25, futureBoost: 1.1, lesson: 'You bought the lesson cheaply. Pros pay for themselves.' },
      ]
    },
  ],
};

const SHARED_EVENTS = [
  {
    id: 's1', age: 30,
    title: 'Marriage decision',
    desc: 'You\'re thinking about getting married. Average wedding: $35k.',
    choices: [
      { label: 'Big wedding, big debt', cost: 35000, happiness: 20, lesson: 'Memorable day. Couples who go into debt for weddings have higher divorce rates though.' },
      { label: 'Small intimate wedding', cost: 8000, happiness: 18, freedom: 5, lesson: 'Same love, fraction of the cost.' },
      { label: 'Courthouse + honeymoon', cost: 4000, happiness: 15, freedom: 10, lesson: 'Skip the show, keep the substance.' },
    ]
  },
  {
    id: 's2', age: 33,
    title: 'Kids?',
    desc: 'A child costs roughly $310k from birth to 18. You and partner are deciding.',
    choices: [
      { label: 'Yes, plan financially first', cost: 5000, happiness: 25, freedom: -20, lesson: 'Biggest purchase of your life. Financial prep matters.', costOfLiving: 1.25 },
      { label: 'Yes, figure it out as you go', cost: 2000, happiness: 25, freedom: -25, lesson: 'Parents do this every day. It works, but tighter.', costOfLiving: 1.3 },
      { label: 'Not now or never', happiness: 5, freedom: 10, lesson: 'Valid choice. Different life, equally legitimate.' },
    ]
  },
  {
    id: 's3', age: 36,
    title: 'Market crash hits',
    desc: 'Your investments just dropped 35%. The news is full of doom.',
    choices: [
      { label: 'Panic sell everything', investMultiplier: 0.65, happiness: -10, knowledge: -5, lesson: 'You locked in losses. Historically the worst move.' },
      { label: 'Hold and stay calm', investMultiplier: 0.65, recoveryBonus: true, knowledge: 15, lesson: 'Markets recover. You keep your shares.' },
      { label: 'Buy more while prices are low', invest: 10000, investMultiplier: 0.65, recoveryBonus: true, knowledge: 25, lesson: 'Buying the dip. Aggressive but historically rewarded.' },
    ]
  },
];

// ============ GAME LOGIC ============

const getIncomeForAge = (path, age) => {
  const curve = path.incomeCurve;
  const ages = Object.keys(curve).map(Number).sort((a, b) => a - b);
  let income = 0;
  for (let i = 0; i < ages.length; i++) {
    if (age >= ages[i]) income = curve[ages[i]];
  }
  return income;
};

// ============ COMPONENTS ============

export default function CFONextGenGame() {
  const [phase, setPhase] = useState('intro'); // intro, pathSelect, allocation, event, summary, complete
  const [path, setPath] = useState(null);
  const [age, setAge] = useState(18);
  const [turnIndex, setTurnIndex] = useState(0);

  // Money
  const [cash, setCash] = useState(0);
  const [savings, setSavings] = useState(0);
  const [investments, setInvestments] = useState(0);
  const [debt, setDebt] = useState(0);
  const [debtAPR, setDebtAPR] = useState(0);

  // Stats
  const [happiness, setHappiness] = useState(50);
  const [freedom, setFreedom] = useState(50);
  const [knowledge, setKnowledge] = useState(50);

  // Modifiers
  const [costOfLiving, setCostOfLiving] = useState(1.0);
  const [futureBoost, setFutureBoost] = useState(1.0);
  const [incomeOverride, setIncomeOverride] = useState(null);

  // Allocation sliders (each turn)
  const [allocSpend, setAllocSpend] = useState(40);
  const [allocSave, setAllocSave] = useState(20);
  const [allocInvest, setAllocInvest] = useState(20);
  const [allocDebt, setAllocDebt] = useState(20);

  // Current turn data
  const [currentEvent, setCurrentEvent] = useState(null);
  const [eventQueue, setEventQueue] = useState([]);
  const [turnLog, setTurnLog] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const netWorth = cash + savings + investments - debt;
  const allocTotal = allocSpend + allocSave + allocInvest + allocDebt;

  // ============ HANDLERS ============

  const selectPath = (pathId) => {
    const p = PATHS[pathId];
    setPath(p);
    setDebt(p.startingDebt);
    setDebtAPR(p.debtAPR);
    setHappiness(p.happinessStart);
    setFreedom(p.freedomStart);
    setKnowledge(p.knowledgeStart);
    setCash(2000);

    // Build event queue: path events sorted by age, plus shared
    const queue = [...EVENTS[pathId], ...SHARED_EVENTS].sort((a, b) => a.age - b.age);
    setEventQueue(queue);
    setPhase('allocation');
  };

  const calculateIncome = () => {
    if (!path) return 0;
    let base = incomeOverride !== null ? incomeOverride : getIncomeForAge(path, age);
    if (path.id === 'entrepreneur' && base > 0) {
      // Variance for entrepreneur
      const variance = (Math.random() - 0.5) * 2 * path.variance;
      base = Math.max(0, Math.round(base * (1 + variance)));
    }
    base = Math.round(base * futureBoost);
    return base;
  };

  const grossIncome = useMemo(() => calculateIncome(), [age, path, incomeOverride, futureBoost]);
  const taxRate = grossIncome < 30000 ? 0.12 : grossIncome < 75000 ? 0.22 : grossIncome < 150000 ? 0.28 : 0.34;
  const taxes = Math.round(grossIncome * taxRate);
  const livingCosts = Math.round(grossIncome * 0.35 * costOfLiving);
  const takeHome = Math.max(0, grossIncome - taxes - livingCosts);

  const submitAllocation = () => {
    if (allocTotal !== 100) return;

    const spendAmt = Math.round(takeHome * allocSpend / 100);
    const saveAmt = Math.round(takeHome * allocSave / 100);
    const investAmt = Math.round(takeHome * allocInvest / 100);
    const debtAmt = Math.round(takeHome * allocDebt / 100);

    setCash(c => c + spendAmt);
    setSavings(s => s + saveAmt);
    setInvestments(i => i + investAmt);
    setDebt(d => Math.max(0, d - debtAmt));

    // Stat effects from allocation style
    let happyDelta = 0, freedomDelta = 0, knowDelta = 0;
    if (allocSpend >= 60) happyDelta += 5;
    if (allocSpend < 25) happyDelta -= 3;
    if (allocSave + allocInvest >= 40) freedomDelta += 4;
    if (allocDebt >= 25) freedomDelta += 3;
    if (allocInvest >= 25) knowDelta += 2;

    setHappiness(h => Math.max(0, Math.min(100, h + happyDelta)));
    setFreedom(f => Math.max(0, Math.min(100, f + freedomDelta)));
    setKnowledge(k => Math.max(0, Math.min(100, k + knowDelta)));

    setTurnLog(prev => [...prev, {
      age, gross: grossIncome, taxes, living: livingCosts, takeHome,
      spent: spendAmt, saved: saveAmt, invested: investAmt, debtPaid: debtAmt
    }]);

    // Check for event at this age
    const event = eventQueue.find(e => e.age === age);
    if (event) {
      setCurrentEvent(event);
      setEventQueue(q => q.filter(e => e.id !== event.id));
      setPhase('event');
    } else {
      advanceYear();
    }
  };

  const handleEventChoice = (choice) => {
    if (choice.cost) setCash(c => Math.max(0, c - choice.cost));
    if (choice.income) setCash(c => c + choice.income);
    if (choice.save) setSavings(s => Math.max(0, s + choice.save));
    if (choice.invest) setInvestments(i => Math.max(0, i + choice.invest));
    if (choice.debtPayment) setDebt(d => Math.max(0, d - choice.debtPayment));
    if (choice.debt) {
      setDebt(d => d + choice.debt);
      if (choice.debtAPR) setDebtAPR(choice.debtAPR);
    }
    if (choice.debtRateNew) setDebtAPR(choice.debtRateNew);
    if (choice.happiness) setHappiness(h => Math.max(0, Math.min(100, h + choice.happiness)));
    if (choice.freedom) setFreedom(f => Math.max(0, Math.min(100, f + choice.freedom)));
    if (choice.knowledge) setKnowledge(k => Math.max(0, Math.min(100, k + choice.knowledge)));
    if (choice.costOfLiving) setCostOfLiving(c => c * choice.costOfLiving);
    if (choice.futureBoost) setFutureBoost(f => f * choice.futureBoost);
    if (choice.incomeOverride) setIncomeOverride(choice.incomeOverride);
    if (choice.investMultiplier) setInvestments(i => Math.round(i * choice.investMultiplier));

    setFeedback({ lesson: choice.lesson, label: choice.label });
  };

  const continueAfterEvent = () => {
    setFeedback(null);
    setCurrentEvent(null);
    advanceYear();
  };

  const advanceYear = () => {
    // Compound investments (7% historical S&P avg)
    setInvestments(i => Math.round(i * 1.07));
    // Savings interest (high-yield ~4%)
    setSavings(s => Math.round(s * 1.04));
    // Debt accrues
    setDebt(d => Math.round(d * (1 + debtAPR)));

    const newAge = age + 1;
    if (newAge > 40) {
      setPhase('complete');
    } else {
      setAge(newAge);
      setTurnIndex(t => t + 1);
      // Reset allocation to defaults
      setAllocSpend(40);
      setAllocSave(20);
      setAllocInvest(20);
      setAllocDebt(20);
      setPhase('allocation');
    }
  };

  const restart = () => {
    setPhase('intro');
    setPath(null);
    setAge(18);
    setTurnIndex(0);
    setCash(0);
    setSavings(0);
    setInvestments(0);
    setDebt(0);
    setDebtAPR(0);
    setHappiness(50);
    setFreedom(50);
    setKnowledge(50);
    setCostOfLiving(1.0);
    setFutureBoost(1.0);
    setIncomeOverride(null);
    setEventQueue([]);
    setTurnLog([]);
    setCurrentEvent(null);
    setFeedback(null);
  };

  // ============ RENDER ============

  if (phase === 'intro') {
    return (
      <div style={S.container}>
        <div style={S.introCard}>
          <div style={S.tag}>CFO OF YOUR LIFE · NEXT GEN</div>
          <h1 style={S.megaTitle}>Build a life.<br/><span style={S.accent}>Manage the money.</span></h1>
          <p style={S.lede}>22 years. Real numbers. Real tradeoffs. Three paths, one shot.</p>

          <div style={S.threeCol}>
            <div style={S.featCard}>
              <div style={S.featNum}>01</div>
              <div style={S.featTitle}>Choose a path</div>
              <div style={S.featDesc}>College, trade, or entrepreneur. Each plays differently.</div>
            </div>
            <div style={S.featCard}>
              <div style={S.featNum}>02</div>
              <div style={S.featTitle}>Allocate every year</div>
              <div style={S.featDesc}>Split your take-home across spending, saving, investing, debt.</div>
            </div>
            <div style={S.featCard}>
              <div style={S.featNum}>03</div>
              <div style={S.featTitle}>Survive 22 years</div>
              <div style={S.featDesc}>Crashes, kids, taxes, opportunities. Decisions compound.</div>
            </div>
          </div>

          <button style={S.cta} onClick={() => setPhase('pathSelect')}>Begin →</button>
        </div>
      </div>
    );
  }

  if (phase === 'pathSelect') {
    return (
      <div style={S.container}>
        <div style={S.card}>
          <div style={S.tag}>STEP 1 OF 3</div>
          <h2 style={S.h2}>Pick your starting path</h2>
          <p style={S.sub}>You're 18. The world is wide open. Choose carefully — this shapes everything.</p>

          <div style={S.pathGrid}>
            {Object.values(PATHS).map(p => (
              <button key={p.id} style={{...S.pathCard, borderColor: p.color}} onClick={() => selectPath(p.id)}>
                <div style={S.pathIcon}>{p.icon}</div>
                <div style={S.pathName}>{p.name}</div>
                <div style={S.pathDesc}>{p.description}</div>
                <div style={S.pathStats}>
                  <div style={S.statRow}><span>Starting debt</span><strong>${p.startingDebt.toLocaleString()}</strong></div>
                  <div style={S.statRow}><span>Debt APR</span><strong>{(p.debtAPR * 100).toFixed(1)}%</strong></div>
                  <div style={S.statRow}><span>Income at 30</span><strong>${(p.incomeCurve[30] || p.incomeCurve[28] || 0).toLocaleString()}</strong></div>
                </div>
                <div style={{...S.pathButton, background: p.color}}>Choose {p.name} →</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'allocation') {
    return (
      <div style={S.container}>
        <div style={S.card}>
          <Header path={path} age={age} netWorth={netWorth} happiness={happiness} freedom={freedom} knowledge={knowledge} />

          <div style={S.section}>
            <div style={S.tag}>YEAR {turnIndex + 1} · ALLOCATE INCOME</div>
            <h2 style={S.h2}>How will you split your take-home?</h2>

            <div style={S.incomeBreakdown}>
              <div style={S.incomeRow}>
                <span>Gross income</span>
                <strong>${grossIncome.toLocaleString()}</strong>
              </div>
              <div style={{...S.incomeRow, color: '#DC2626'}}>
                <span>Taxes ({(taxRate * 100).toFixed(0)}%)</span>
                <strong>−${taxes.toLocaleString()}</strong>
              </div>
              <div style={{...S.incomeRow, color: '#DC2626'}}>
                <span>Living costs</span>
                <strong>−${livingCosts.toLocaleString()}</strong>
              </div>
              <div style={{...S.incomeRow, ...S.takeHomeRow}}>
                <span>Take-home</span>
                <strong>${takeHome.toLocaleString()}</strong>
              </div>
            </div>

            <div style={S.allocators}>
              <Slider label="💸 Lifestyle / Spending" value={allocSpend} setValue={setAllocSpend} amount={Math.round(takeHome * allocSpend / 100)} color="#FF6B6B" />
              <Slider label="🏦 Savings (4% HYSA)" value={allocSave} setValue={setAllocSave} amount={Math.round(takeHome * allocSave / 100)} color="#4ECDC4" />
              <Slider label="📈 Investments (7% avg)" value={allocInvest} setValue={setAllocInvest} amount={Math.round(takeHome * allocInvest / 100)} color="#34D399" />
              {debt > 0 && (
                <Slider label={`🔴 Debt payoff (${(debtAPR * 100).toFixed(1)}% APR)`} value={allocDebt} setValue={setAllocDebt} amount={Math.round(takeHome * allocDebt / 100)} color="#A78BFA" />
              )}
            </div>

            <div style={{...S.allocStatus, color: allocTotal === 100 ? '#34D399' : '#DC2626'}}>
              Total: {allocTotal}% {allocTotal === 100 ? '✓' : `(must equal 100%)`}
            </div>

            {debt > 0 && (
              <div style={S.debtWarning}>
                Outstanding debt: <strong>${debt.toLocaleString()}</strong> at {(debtAPR * 100).toFixed(1)}% APR.
                Without payments, this grows by ${Math.round(debt * debtAPR).toLocaleString()} this year.
              </div>
            )}

            <button
              style={{...S.cta, opacity: allocTotal === 100 ? 1 : 0.4, cursor: allocTotal === 100 ? 'pointer' : 'not-allowed'}}
              onClick={submitAllocation}
              disabled={allocTotal !== 100}
            >
              Lock in this year's plan →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'event') {
    return (
      <div style={S.container}>
        <div style={S.card}>
          <Header path={path} age={age} netWorth={netWorth} happiness={happiness} freedom={freedom} knowledge={knowledge} />

          {!feedback ? (
            <div style={S.section}>
              <div style={{...S.tag, background: '#FEF3C7', color: '#92400E'}}>LIFE EVENT · AGE {age}</div>
              <h2 style={S.h2}>{currentEvent.title}</h2>
              <p style={S.eventDesc}>{currentEvent.desc}</p>

              <div style={S.eventChoices}>
                {currentEvent.choices.map((choice, i) => (
                  <button key={i} style={S.eventChoice} onClick={() => handleEventChoice(choice)}>
                    <div style={S.choiceLetter}>{String.fromCharCode(65 + i)}</div>
                    <div style={S.choiceContent}>
                      <div style={S.choiceLabel}>{choice.label}</div>
                      <div style={S.choiceMeta}>
                        {choice.cost ? `Cost: $${choice.cost.toLocaleString()}` : ''}
                        {choice.debt ? ` · Adds $${choice.debt.toLocaleString()} debt` : ''}
                        {choice.income ? ` · +$${choice.income.toLocaleString()} income` : ''}
                        {choice.incomeOverride ? ` · Sets income to $${choice.incomeOverride.toLocaleString()}` : ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={S.section}>
              <div style={{...S.tag, background: '#D1FAE5', color: '#065F46'}}>LESSON</div>
              <h2 style={S.h2}>{feedback.label}</h2>
              <p style={S.lessonText}>{feedback.lesson}</p>
              <button style={S.cta} onClick={continueAfterEvent}>Continue →</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'complete') {
    const finalScore = netWorth;
    const grade =
      finalScore >= 1000000 ? { label: 'Wealthy', color: '#34D399' } :
      finalScore >= 500000 ? { label: 'Comfortable', color: '#4ECDC4' } :
      finalScore >= 200000 ? { label: 'On Track', color: '#FFB84D' } :
      finalScore >= 0 ? { label: 'Struggling', color: '#FB923C' } :
      { label: 'Underwater', color: '#DC2626' };

    const lifeBalance = Math.round((happiness + freedom + knowledge) / 3);

    return (
      <div style={S.container}>
        <div style={S.completeCard}>
          <div style={S.tag}>AGE 40 · LIFE REVIEW</div>
          <h1 style={S.megaTitle}>Your Net Worth</h1>
          <div style={{...S.bigNumber, color: grade.color}}>${netWorth.toLocaleString()}</div>
          <div style={{...S.gradeBadge, background: grade.color}}>{grade.label}</div>

          <div style={S.completeGrid}>
            <div style={S.completeBox}>
              <div style={S.completeLabel}>Cash</div>
              <div style={S.completeValue}>${cash.toLocaleString()}</div>
            </div>
            <div style={S.completeBox}>
              <div style={S.completeLabel}>Savings</div>
              <div style={S.completeValue}>${savings.toLocaleString()}</div>
            </div>
            <div style={S.completeBox}>
              <div style={S.completeLabel}>Investments</div>
              <div style={S.completeValue}>${investments.toLocaleString()}</div>
            </div>
            <div style={S.completeBox}>
              <div style={S.completeLabel}>Remaining Debt</div>
              <div style={{...S.completeValue, color: debt > 0 ? '#DC2626' : '#34D399'}}>${debt.toLocaleString()}</div>
            </div>
          </div>

          <div style={S.lifeMetrics}>
            <h3 style={S.lifeMetricsTitle}>Life Balance: {lifeBalance}/100</h3>
            <StatBar label="Happiness" value={happiness} color="#FF6B6B" />
            <StatBar label="Freedom" value={freedom} color="#4ECDC4" />
            <StatBar label="Knowledge" value={knowledge} color="#A78BFA" />
          </div>

          <div style={S.recap}>
            <h3 style={S.recapTitle}>The verdict</h3>
            <p style={S.recapText}>
              You played the <strong>{path.name}</strong> path. Money isn't everything — your life balance scored {lifeBalance}/100.
              {netWorth > 500000 && lifeBalance > 65 && " You built wealth AND a life. That's the real win."}
              {netWorth > 500000 && lifeBalance <= 65 && " Wealthy but worn out. Was the grind worth it?"}
              {netWorth < 200000 && lifeBalance > 70 && " Light on cash, rich in life. Some say that's the better trade."}
              {netWorth < 0 && " Deep in the red. The good news: this was a simulation. The lessons are real."}
            </p>
          </div>

          <button style={S.cta} onClick={restart}>Try a different path →</button>
        </div>
      </div>
    );
  }

  return null;
}

// ============ SUB-COMPONENTS ============

function Header({ path, age, netWorth, happiness, freedom, knowledge }) {
  return (
    <div style={S.header}>
      <div style={S.headerTop}>
        <div style={{...S.pathPill, background: path.color}}>{path.icon} {path.name} · Age {age}</div>
        <div style={S.netWorthDisplay}>
          <div style={S.netWorthLabel}>Net Worth</div>
          <div style={{...S.netWorthValue, color: netWorth >= 0 ? '#1C1917' : '#DC2626'}}>
            ${netWorth.toLocaleString()}
          </div>
        </div>
      </div>
      <div style={S.statsRow}>
        <StatBar label="❤️ Happy" value={happiness} color="#FF6B6B" compact />
        <StatBar label="🕊️ Freedom" value={freedom} color="#4ECDC4" compact />
        <StatBar label="🧠 Smart" value={knowledge} color="#A78BFA" compact />
      </div>
    </div>
  );
}

function StatBar({ label, value, color, compact }) {
  return (
    <div style={compact ? S.statBarCompact : S.statBarFull}>
      <div style={S.statBarLabel}>
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div style={S.statBarTrack}>
        <div style={{...S.statBarFill, width: `${value}%`, background: color}} />
      </div>
    </div>
  );
}

function Slider({ label, value, setValue, amount, color }) {
  return (
    <div style={S.sliderRow}>
      <div style={S.sliderHeader}>
        <span style={S.sliderLabel}>{label}</span>
        <div style={S.sliderRight}>
          <span style={S.sliderAmount}>${amount.toLocaleString()}</span>
          <span style={{...S.sliderPct, color}}>{value}%</span>
        </div>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        style={{...S.slider, accentColor: color}}
      />
    </div>
  );
}

// ============ STYLES ============

const S = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #FAFAF9 0%, #F5F5F4 100%)',
    padding: '24px 16px',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center'
  },
  introCard: {
    maxWidth: '760px', width: '100%', background: '#FFF',
    borderRadius: '24px', padding: '56px 48px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 20px 60px rgba(0,0,0,0.08)',
    border: '1px solid rgba(0,0,0,0.04)'
  },
  card: {
    maxWidth: '760px', width: '100%', background: '#FFF',
    borderRadius: '24px', padding: '32px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 20px 60px rgba(0,0,0,0.08)',
    border: '1px solid rgba(0,0,0,0.04)'
  },
  completeCard: {
    maxWidth: '760px', width: '100%', background: '#FFF',
    borderRadius: '24px', padding: '48px 40px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 20px 60px rgba(0,0,0,0.08)',
    border: '1px solid rgba(0,0,0,0.04)', textAlign: 'center'
  },
  tag: {
    display: 'inline-block', fontSize: '11px', fontWeight: '700',
    letterSpacing: '0.15em', color: '#78716C', background: '#F5F5F4',
    padding: '6px 12px', borderRadius: '6px', marginBottom: '16px',
    fontFamily: '"SF Mono", Monaco, monospace'
  },
  megaTitle: {
    fontSize: '52px', fontWeight: '900', color: '#0C0A09',
    margin: '0 0 16px 0', lineHeight: '1.05', letterSpacing: '-0.04em'
  },
  accent: { color: '#F97316' },
  lede: {
    fontSize: '18px', color: '#57534E', lineHeight: '1.5',
    margin: '0 0 36px 0', fontWeight: '500'
  },
  h2: {
    fontSize: '28px', fontWeight: '800', color: '#0C0A09',
    margin: '0 0 12px 0', letterSpacing: '-0.02em', lineHeight: '1.2'
  },
  sub: {
    fontSize: '15px', color: '#78716C', margin: '0 0 24px 0', lineHeight: '1.5'
  },
  threeCol: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '36px'
  },
  featCard: {
    background: '#FAFAF9', border: '1px solid #E7E5E4',
    borderRadius: '14px', padding: '20px 16px'
  },
  featNum: {
    fontSize: '11px', fontFamily: '"SF Mono", monospace',
    color: '#A8A29E', fontWeight: '700', marginBottom: '8px'
  },
  featTitle: {
    fontSize: '15px', fontWeight: '700', color: '#0C0A09', marginBottom: '6px'
  },
  featDesc: {
    fontSize: '13px', color: '#57534E', lineHeight: '1.4'
  },
  cta: {
    background: '#0C0A09', color: '#FFF', border: 'none',
    padding: '16px 28px', borderRadius: '12px', fontSize: '15px',
    fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
    width: '100%', transition: 'transform 0.15s'
  },
  pathGrid: {
    display: 'flex', flexDirection: 'column', gap: '12px'
  },
  pathCard: {
    background: '#FAFAF9', border: '2px solid', borderRadius: '16px',
    padding: '20px', cursor: 'pointer', textAlign: 'left',
    fontFamily: 'inherit', display: 'block', width: '100%'
  },
  pathIcon: { fontSize: '36px', marginBottom: '8px' },
  pathName: {
    fontSize: '20px', fontWeight: '800', color: '#0C0A09',
    marginBottom: '4px', letterSpacing: '-0.01em'
  },
  pathDesc: {
    fontSize: '14px', color: '#57534E', marginBottom: '14px', lineHeight: '1.4'
  },
  pathStats: {
    background: '#FFF', borderRadius: '10px', padding: '12px',
    border: '1px solid #E7E5E4', marginBottom: '14px',
    display: 'flex', flexDirection: 'column', gap: '6px'
  },
  statRow: {
    display: 'flex', justifyContent: 'space-between', fontSize: '13px',
    color: '#57534E', fontFamily: '"SF Mono", monospace'
  },
  pathButton: {
    color: '#FFF', padding: '10px 16px', borderRadius: '10px',
    fontSize: '14px', fontWeight: '600', textAlign: 'center'
  },
  header: {
    paddingBottom: '20px', borderBottom: '1px solid #E7E5E4', marginBottom: '24px'
  },
  headerTop: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px'
  },
  pathPill: {
    color: '#FFF', padding: '6px 14px', borderRadius: '999px',
    fontSize: '13px', fontWeight: '700'
  },
  netWorthDisplay: { textAlign: 'right' },
  netWorthLabel: {
    fontSize: '10px', color: '#A8A29E', textTransform: 'uppercase',
    letterSpacing: '0.1em', fontFamily: '"SF Mono", monospace', fontWeight: '600'
  },
  netWorthValue: {
    fontSize: '24px', fontWeight: '900', letterSpacing: '-0.02em',
    fontFamily: '"SF Mono", monospace'
  },
  statsRow: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px'
  },
  statBarFull: { marginBottom: '12px' },
  statBarCompact: {},
  statBarLabel: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: '12px', color: '#57534E', marginBottom: '4px',
    fontWeight: '600'
  },
  statBarTrack: {
    height: '6px', background: '#F5F5F4', borderRadius: '999px', overflow: 'hidden'
  },
  statBarFill: {
    height: '100%', borderRadius: '999px', transition: 'width 0.4s'
  },
  section: {},
  incomeBreakdown: {
    background: '#FAFAF9', borderRadius: '12px', padding: '16px',
    marginBottom: '20px', border: '1px solid #E7E5E4'
  },
  incomeRow: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: '14px', color: '#57534E', padding: '6px 0',
    fontFamily: '"SF Mono", monospace'
  },
  takeHomeRow: {
    borderTop: '1px solid #E7E5E4', marginTop: '6px',
    paddingTop: '12px', color: '#0C0A09', fontWeight: '700', fontSize: '16px'
  },
  allocators: {
    display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px'
  },
  sliderRow: {
    background: '#FAFAF9', borderRadius: '12px', padding: '14px',
    border: '1px solid #E7E5E4'
  },
  sliderHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '10px'
  },
  sliderLabel: { fontSize: '14px', fontWeight: '600', color: '#0C0A09' },
  sliderRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  sliderAmount: {
    fontSize: '13px', color: '#78716C', fontFamily: '"SF Mono", monospace'
  },
  sliderPct: {
    fontSize: '15px', fontWeight: '800', minWidth: '42px',
    textAlign: 'right', fontFamily: '"SF Mono", monospace'
  },
  slider: { width: '100%', cursor: 'pointer' },
  allocStatus: {
    fontSize: '14px', fontWeight: '700', textAlign: 'center',
    marginBottom: '16px', fontFamily: '"SF Mono", monospace'
  },
  debtWarning: {
    background: '#FEF2F2', border: '1px solid #FECACA',
    borderRadius: '10px', padding: '12px', marginBottom: '16px',
    fontSize: '13px', color: '#991B1B', lineHeight: '1.5'
  },
  eventDesc: {
    fontSize: '16px', color: '#44403C', lineHeight: '1.6',
    margin: '0 0 24px 0', background: '#FAFAF9', padding: '16px',
    borderRadius: '12px', border: '1px solid #E7E5E4'
  },
  eventChoices: {
    display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px'
  },
  eventChoice: {
    display: 'flex', alignItems: 'flex-start', gap: '14px',
    background: '#FAFAF9', border: '2px solid #E7E5E4',
    borderRadius: '12px', padding: '16px', cursor: 'pointer',
    fontFamily: 'inherit', textAlign: 'left', width: '100%',
    transition: 'all 0.15s'
  },
  choiceLetter: {
    background: '#0C0A09', color: '#FFF', width: '28px', height: '28px',
    borderRadius: '8px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '13px', fontWeight: '700',
    flexShrink: 0, fontFamily: '"SF Mono", monospace'
  },
  choiceContent: { flex: 1 },
  choiceLabel: {
    fontSize: '15px', fontWeight: '600', color: '#0C0A09', marginBottom: '4px'
  },
  choiceMeta: {
    fontSize: '12px', color: '#78716C', fontFamily: '"SF Mono", monospace'
  },
  lessonText: {
    fontSize: '17px', color: '#44403C', lineHeight: '1.6',
    margin: '0 0 24px 0', fontStyle: 'italic'
  },
  bigNumber: {
    fontSize: '64px', fontWeight: '900', margin: '12px 0',
    letterSpacing: '-0.04em', fontFamily: '"SF Mono", monospace'
  },
  gradeBadge: {
    display: 'inline-block', color: '#FFF', padding: '8px 20px',
    borderRadius: '999px', fontSize: '14px', fontWeight: '700',
    marginBottom: '32px', letterSpacing: '0.05em'
  },
  completeGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px', marginBottom: '24px', textAlign: 'left'
  },
  completeBox: {
    background: '#FAFAF9', borderRadius: '12px', padding: '14px',
    border: '1px solid #E7E5E4'
  },
  completeLabel: {
    fontSize: '11px', color: '#78716C', textTransform: 'uppercase',
    letterSpacing: '0.05em', marginBottom: '4px',
    fontFamily: '"SF Mono", monospace', fontWeight: '600'
  },
  completeValue: {
    fontSize: '20px', fontWeight: '800', color: '#0C0A09',
    fontFamily: '"SF Mono", monospace'
  },
  lifeMetrics: {
    background: '#FAFAF9', borderRadius: '14px', padding: '20px',
    marginBottom: '20px', border: '1px solid #E7E5E4', textAlign: 'left'
  },
  lifeMetricsTitle: {
    fontSize: '14px', fontWeight: '700', color: '#0C0A09',
    margin: '0 0 14px 0', textTransform: 'uppercase', letterSpacing: '0.05em'
  },
  recap: {
    background: '#FFF7ED', borderRadius: '14px', padding: '20px',
    marginBottom: '24px', border: '1px solid #FED7AA', textAlign: 'left'
  },
  recapTitle: {
    fontSize: '12px', fontWeight: '700', color: '#92400E',
    margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em'
  },
  recapText: {
    fontSize: '15px', color: '#44403C', lineHeight: '1.6', margin: 0
  }
};
