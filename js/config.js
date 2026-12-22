/* =====================================================================
   INSURANCE TYCOON - CONFIG
   ---------------------------------------------------------------------
   Every number you might want to tweak for balance lives here.
   Nothing in this file is real market data. Every made-up number is
   marked ASSUMED. Change a number, reload the page, and the game uses it.

   After changing numbers, regenerate the preset saves:
       node tools/make-presets.js
   and check balance with:
       node tools/simulate.js --games 200 --years 20
   ===================================================================== */
(function (IT) {
  'use strict';

  IT.CONFIG = {
    version: 1,

    /* ---------- Company start ---------- */
    start: {
      year: 2027,                 // calendar year shown for month 1 (fictional timeline)
      cash: 6000000,              // ASSUMED starting cash, RM
      companyName: 'Tebrau General Insurance Berhad', // fictional company
      carPolicies: 3000,          // ASSUMED starting private car book
      priceVsMarket: 1.08         // ASSUMED: the previous owner priced 8% above market, so a hands-off first year is roughly break-even
    },

    /* ---------- Expenses (all RM, ASSUMED) ---------- */
    expenses: {
      staffBasePerMonth: 14000,       // core team: CEO, finance, compliance (claims and sales teams: see operations)
      staffPerPolicyPerMonth: 1.5,    // admin and customer service: more customers, more staff
      rentBasePerMonth: 15000,        // office in JB
      perProductLinePerMonth: 6000,   // each product line needs specialists
      claimHandlingPerClaim: 20       // postage, surveys and admin for one claim (the handlers' salaries are in operations)
    },

    /* ---------- Operations: staff teams (iteration 22) ----------
       Work is counted in "standard claims" and "standard sales": a car claim or a car policy is 1,
       a factory fire claim or a factory policy is more work (see work below). All numbers ASSUMED. */
    operations: {
      teams: {
        claims: { name: 'Claims handlers', salary: 3500, perHead: 35, hireMonths: 2, min: 2, headroom: 1.6 },     // standard claims a month each
        sales: { name: 'Underwriters and sales', salary: 4500, perHead: 300, hireMonths: 1, min: 1, headroom: 1.3 } // standard new policies a month each
      },
      wageGrowth: 0.03,                  // salaries rise 3% a year
      severanceMonths: 1,                // letting someone go costs a month's salary
      work: { claimPer: 5000, claimMax: 6, salePer: 2500, saleMax: 10 },   // work = claim size / RM 5,000 (1 to 12); policy price / RM 2,500 (1 to 30)
      auto: { fireAbove: 1.25, fireTo: 1.1 },                              // auto-staff lets people go only when a team is 25% too big
      fraudAtDoor: { slope: 0.5, min: 0.75, max: 1.25 },                   // a stretched sales team lets more fraudsters in
      it: [
        { name: 'Online policy portal', cost: 500000, months: 6 },
        { name: 'Claims app with photo upload', cost: 3000000, months: 6 },
        { name: 'Automated underwriting rules', cost: 15000000, months: 9 },
        { name: 'A modern core system', cost: 60000000, months: 12 }
      ],
      itGain: 0.15,                      // each IT level: both teams handle 15% more, admin cost per policy 10% lower
      itAdminSaving: 0.10,
      itUpkeep: 0.05                     // a year, as a share of what the systems cost
    },

    /* ---------- Claims handling capacity ---------- */
    claimsDesk: {
      windscreenMax: 6000,               // ASSUMED: a bigger car claim (in today's money) is never just a windscreen
      baseCapacityPerMonth: 40,        // ASSUMED claims a minimum team can process monthly
      capacityHeadroom: 1.4,           // ASSUMED team is staffed for 140% of a normal month's claims
      fraudInvestigateChance: 0.75,    // ASSUMED share of fraud claims flagged
      fraudRejectChance: 0.85,         // ASSUMED share of flagged fraud that is rejected
      randomInvestigateChance: 0.04,   // ASSUMED honest claims checked anyway
      investigationExtraMonths: 2,
      estimateNoise: 0.25              // ASSUMED how wrong a claim estimate can be (cv)
    },

    /* ---------- Big claims that need your signature (iteration 34) ---------- */
    signoff: {
      monthlyChance: 0.45, minGapMonths: 2, firstMonth: 1,   // about 3 to 4 a year
      minClaim: 8000,                  // ASSUMED smallest claim that reaches your desk (RM)
      premiumShare: 0.02,              // ASSUMED ...or this share of a month's premium, if that is more
      flaggedWeight: 2.5,              // ASSUMED a claim the team already doubts reaches you at a smaller size
      clueFraud: 0.75, clueHonest: 0.2, // ASSUMED how often one clue looks wrong on a false / an honest claim
      pay: { sat: 0.5 },               // ASSUMED quick payment: word gets around
      investigate: { feeMin: 800, feeShare: 0.03, honestSat: 1 },   // ASSUMED fee, and the goodwill lost if the customer was honest
      offer: { pay: 0.8, accept: 0.55, fraudAccept: 0.95, refusedSat: 2, refusedMonths: 2 }, // ASSUMED offer 80% of the claim
      clues: {
        good: ['The customer has been with us for years and has never claimed before.', 'All the papers are here, and the dates match.', 'An independent witness tells the same story.',
          'The customer rang us the same day and has answered every question.', 'The amount is about normal for this kind of loss.', 'An official report backs up the story.'],
        bad: ['The policy was taken out only a few weeks before the loss.', 'What we were told on the phone does not match the claim form.', 'The receipts are missing, and nobody can say where they went.',
          'The same name appears on three other odd claims this year.', 'The customer is pushing hard to be paid this week, in cash.', 'The photos look older than the date of the loss.']
      }
    },

    /* ---------- Customer satisfaction ---------- */
    satisfaction: {
      start: 75,
      target: 85,                // satisfaction drifts towards this when claims are paid on time
      delayPenalty: 25,          // points lost per extra "normal settlement time" of delay
      backlogPenalty: 90,        // points lost when the month's claims are twice what the team can handle (ASSUMED, iteration 22)
      smoothing: 0.25,           // how fast satisfaction moves each month
      retentionEffect: 0.10,     // +/-10% retention swing between 0 and 100 satisfaction
      newBusinessEffect: 0.30    // +/-30% new customers swing
    },

    /* ---------- Market ---------- */
    market: {
      reachPerLevel: 0.0066,     // ASSUMED: each level makes you better known (+0.66% new customers; level 200 = 2.3 times level 1, as level 12 was on the old 12-level ladder)
      maxRetention: 0.97,
      priceSliderMin: 0.5,       // slider range as a multiple of market price
      priceSliderMax: 2.0,
      // Pricing preview range (iteration 23): seasons, shocks and claims inflation add about this much to a calm year's
      // claims on average, and chance spreads the result: a part that shrinks with more claims, and a part every year has
      // (shocks, seasons). Fitted to 30 simulated careers so the range holds about two years in three.
      previewShock: 0.2, previewSevSpread: 1.3, previewBaseSpread: 0.17
    },

    /* ---------- Investments (iteration 19) ----------
       The money waiting to pay claims (the "float") is invested. One choice: a style.
       Yearly return: average `mean`, swing `sd` (one standard deviation over a year). Monthly
       returns are random. `capitalCharge`: extra capital the regulator wants, as a share of the
       money invested (shares count as risky; a simplified version of risk-based capital).
       `crash`: what a market crash takes from the money invested. All ASSUMED. */
    investments: {
      unlockLevel: 25,            // ASSUMED: Balanced and Bold open at level 25; Safe from the start
      changeEveryMonths: 3,       // the style can be changed at most once a quarter
      styles: [
        { id: 'safe', name: 'Safe', text: 'Bank deposits and government bonds', mean: 0.030, sd: 0.006, capitalCharge: 0, crash: 0 },
        { id: 'balanced', name: 'Balanced', text: 'Adds company bonds and some shares', mean: 0.050, sd: 0.060, capitalCharge: 0.04, crash: -0.08 },
        { id: 'bold', name: 'Bold', text: 'Mostly shares', mean: 0.070, sd: 0.140, capitalCharge: 0.10, crash: -0.22 }
      ]
    },

    /* ---------- Audits and inspections (iteration 20) ----------
       Reserve strength multiplies the money held for unpaid claims (case estimates and IBNR).
       All numbers ASSUMED. */
    oversight: {
      strengths: [
        { id: 'cautious', name: 'Cautious', factor: 1.10, text: 'Hold 10% more than the best estimate. Profit looks lower now; the extra comes back when claims settle.' },
        { id: 'normal', name: 'Normal', factor: 1.00, text: 'Hold the best estimate of what claims will cost.' },
        { id: 'optimistic', name: 'Optimistic', factor: 0.88, text: 'Hold 12% less. Profit and capital look better now, but claims still cost what they cost, and auditors notice.' }
      ],
      changeEveryMonths: 3,
      // year-end audit: chance the auditor objects to optimistic reserves = first + perYear x years held (capped)
      audit: { firstYear: 0.30, perYear: 0.20, max: 0.95, cpPenalty: -40 },
      inspection: {
        minMonth: 36, minGapMonths: 24,
        baseChance: 0.006,            // a month, about once in 14 years
        extraChance: 0.01,            // a month, for each worry: thin solvency, unhappy customers, claims backlog, recent audit objection
        satisfactionFloor: 65, backlogShare: 0.3, priceFloor: 0.85,   // findings: below these
        deadlineMonths: 6,
        fineShare: 0.01, fineMin: 100000, repeatMonths: 36,   // fine: 1% of yearly premium, at least RM 100k
        cpWarning: -15, cpFine: -40, cpClean: 10
      }
    },

    /* ---------- Partnerships (iteration 21) ----------
       Co-insurance on big risks, sales partners, the motor pool, buying a book of customers.
       All numbers ASSUMED; all names fictional. */
    partners: {
      coins: {
        products: ['marine', 'plant', 'eng', 'iar'],    // offers come once you hold one of these
        monthlyChance: 0.08, minGapMonths: 6, maxActive: 4, months: 12,
        sizeOfCapital: [4, 10], minSize: 20000000, maxSize: 3000000000,   // the whole risk's cover (sum insured)
        claimsPerYear: 0.5, lossMean: 0.006, lossCv: 2, lossCap: 0.08,     // each loss: a share of the sum insured
        targetLossRatio: 0.62, hiddenCv: 0.35,          // the price assumes 62%; each risk is secretly better or worse
        lead: { share: 0.30, feeOnOthers: 0.05 },       // the leader earns 5% of the followers' premium
        follow: { share: 0.12 },
        clients: {
          marine: [['a palm oil exporter shipping from Pasir Gudang', 'jb'], ['a container line calling at Tanjung Pelepas', 'pontian'], ['an electronics maker shipping from Kulai', 'kulai']],
          plant: [['a 12,000-hectare oil palm estate', 'kluang'], ['a rubber and palm group', 'segamat'], ['a coconut and pineapple estate', 'pontian']],
          eng: [['a new Pengerang petrochemical unit', 'kt'], ['a Kulai data centre under construction', 'kulai'], ['a coastal highway bridge', 'bp']],
          iar: [['a Pasir Gudang chemical plant', 'jb'], ['a Tanjung Langsat steel mill', 'jb'], ['a Muar furniture factory group', 'muar']]
        },
        insurers: ['Tanjung Assurance', 'Seri Mahkota General', 'Delima Insurance Berhad', 'Permata Selatan Insurance']   // the rivals (below)
      },
      sales: [
        { id: 'dealers', name: 'Kereta Jaya dealer group', kind: 'Car dealers', products: ['car'], minLevel: 25, newBiz: 1.4, commissionAdd: 0.08,
          text: 'Showrooms across Johor sell your car cover with every new car.' },
        { id: 'bank', name: 'Bank Selatan Makmur', kind: 'Bank', products: ['home', 'pa'], minLevel: 44, newBiz: 1.4, commissionAdd: 0.10,
          text: 'The bank offers your home and accident cover to people taking a home loan.' },
        { id: 'online', name: 'PasarPolisi.my', kind: 'Online platform', products: ['travel'], minLevel: 50, newBiz: 1.5, commissionAdd: 0.10,
          text: 'A price comparison website sells your travel cover next to everyone else\'s.' }
      ],
      changeEveryMonths: 3,
      askAfterMonths: 36, askChance: 0.04, askAdd: 0.03, maxAdd: 0.06,   // commission points on the partner's own sales   // partners ask for a bigger cut
      pool: { products: ['car', 'moto', 'tpo', 'fleet'], levy: 0.005, lossChance: 0.12, lossShare: 0.015 },
      book: { minLevel: 40, monthlyChance: 0.008, cooldownMonths: 60, products: ['car', 'moto', 'home', 'pa', 'travel', 'health'],
        share: [0.15, 0.3], minPolicies: 300, priceOfPremium: 0.2, priceVsMarket: 0.95,
        sellers: ['Delima Insurance Berhad', 'Pelangi General Insurance', 'Cahaya Timur Assurance'] }
    },

    /* ---------- Rivals (iteration 24) ----------
       Four fictional Johor insurers. Each starts bigger than you (yearly premium, RM) and grows
       fast while the market is young, slower later:
         growth = gLate + (gEarly - gLate) x e^(-year / growthFade)
       Tuned (ASSUMED) so a sensible player passes Delima around year 7, Permata around 14,
       Tanjung around 19 and Seri Mahkota around year 25. crBase = their usual combined ratio. */
    rivals: {
      list: [
        { id: 'seri', name: 'Seri Mahkota General', short: 'Seri Mahkota', start: 60e6, gEarly: 0.21, gLate: 0.09, crBase: 0.905 },    // ASSUMED (0.93 until iteration 38: Madam Helena should be hard to beat)
        { id: 'tanjung', name: 'Tanjung Assurance', short: 'Tanjung', start: 45e6, gEarly: 0.20, gLate: 0.08, crBase: 0.96 },          // ASSUMED
        { id: 'permata', name: 'Permata Selatan Insurance', short: 'Permata Selatan', start: 30e6, gEarly: 0.17, gLate: 0.07, crBase: 0.97 }, // ASSUMED
        { id: 'delima', name: 'Delima Insurance Berhad', short: 'Delima', start: 12e6, gEarly: 0.12, gLate: 0.05, crBase: 1.00 }      // ASSUMED: often struggling
      ],
      growthFade: 10,
      growthNoise: 0.03, crNoise: 0.03,               // ASSUMED: year-to-year luck
      floodYearCr: 0.06,                              // ASSUMED: a flood year adds 3-9 points to their combined ratio
      shrinkAfterLosses: 0.04,                        // two loss years in a row: they grow 4 points slower
      // Each January a rival picks its prices. If you took market share last year, they are more
      // likely to cut prices (reactToShare x your share gain, at most reactMax more chance).
      cheapChance: 0.15, dearChance: 0.12, cheapAfterLoss: 0.05, dearAfterLoss: 0.5, reactToShare: 8, reactMax: 0.3,   // ASSUMED
      stance: {
        cheap: { growth: 0.03, cr: 0.04 },            // cutting prices: they grow faster and earn less
        normal: { growth: 0, cr: 0 },
        dear: { growth: -0.03, cr: -0.03 }
      },
      // your new customers: x0.95 if every rival cuts prices, x1.05 if every rival raises them (weighted by size)
      stanceNewBiz: { cheap: 0.95, normal: 1, dear: 1.05 }   // ASSUMED: subtle on purpose
    },

    /* ---------- A rival with a face (iteration 38) ----------
       Madam Helena of Seri Mahkota (invented). Each December: who kept more of each RM 100? */
    nemesis: {
      person: 'helena', company: 'seri', firstCard: 'helena_hello',
      win: { newBiz: 1.03, months: 6 }, lose: { newBiz: 0.98, months: 6 },   // ASSUMED: small, so the race adds spice and not a snowball
      gapMonths: 5,                                   // ASSUMED: she comments at most this often
      cut: 0.05, raise: 0.08, badQuarter: 1.03, goodQuarter: 0.80, backlog: 0.25, warmFrom: 3,   // ASSUMED: what she notices
      lines: {
        flood: ['My car park is a swimming pool. Yours too? Then let us see who pays faster.', 'Rain does not read league tables. Good luck with the phones.'],
        cut: ['Cutting prices? I tried that in my second year. It was a very expensive year.', 'Cheaper than me now? Lovely. Send me a postcard when the claims come.', 'I saw your new prices. My actuary laughed so hard he had to sit down.'],
        cutWarm: ['Careful with those prices. I would hate to win because you ran out of money.', 'I know that trick. It works, if you stop in time.'],
        raise: ['Raising prices? My agents are already calling your customers. Thank you.', 'So brave. Your customers came to my counter to tell me about it.'],
        raiseWarm: ['Higher prices? Good. Somebody in this town should charge what a risk really costs.'],
        cheap: ['I have cut my prices this year. Nothing personal. Well, a little.', 'My new prices are out. I hope you like them. Your customers do.'],
        bad: ['I read your quarterly report twice. The second time for fun.', 'More going out than coming in? We have all been there. I was there in 1998.'],
        badWarm: ['A bad quarter is only a bad quarter. Two are a habit. Look at your prices.'],
        good: ['Not bad this quarter. Beginner\'s luck lasts until the monsoon.', 'A good quarter! I have had sixty of those. But well done.'],
        goodWarm: ['A very good quarter. I told my own team to look at how you did it.'],
        backlog: ['Your customers phone me to ask about their claims. Shall I send you some staff, or flowers?', 'I drove past your office. Is that queue for claims, or is there free food?']
      }
    },

    /* ---------- Board goals (iteration 24) ----------
       Each January the board sets goalsPerYear goals; each met earns its points in December, and
       all met lifts the year grade one step. Targets scale with the company. */
    board: {
      goalsPerYear: 3,
      cp: { cr: 12, growth: 10, sat: 8, solv: 8, district: 10, licence: 10, rank: 12 },   // ASSUMED: a year's normal points are about 250-320
      cr: { firstYear: 0.98, slack: 0.01, min: 0.88, max: 0.97 },   // target: last year's combined ratio + 1 point, between 88% and 97%
      growth: [{ belowLevel: 30, rate: 0.10 }, { belowLevel: 60, rate: 0.07 }, { belowLevel: 100, rate: 0.05 }, { belowLevel: 999, rate: 0.04 }],   // ASSUMED
      sat: { add: 0, min: 65, max: 85 },               // target: today's satisfaction, between 65 and 85
      solv: { min: 1.6, max: 2.5, recover: 1.5 },     // below 160% today: the goal is to get back to 150%
      // iteration 38: in January you may swap goals and make them harder, for double points
      hard: { points: 2, cr: -0.03, growth: 1.6, sat: 5, solv: 0.3 },   // ASSUMED: 3 points lower combined ratio, 1.6x the growth, 5 more satisfaction, 30 points more solvency
      licenceLevelsAhead: 3,                          // a product within 3 levels can be a goal
      rankGap: 1.6                                    // climbing a place is a goal only if the next insurer is at most 1.6x your size
    },

    /* ---------- Takaful fund (iteration 25) ----------
       A simplified wakalah model. Analogy: a kampung savings pot. Neighbours put money into a shared
       pot to help whoever has a bad day; you are paid a fee to look after the pot, but the pot is theirs.
         contribution -> wakalah fee (company income) + the rest into the participants' risk fund
         the fund pays claims and retakaful, and earns from Shariah-compliant investments (sukuk)
         if the fund runs short, the company lends it money with no interest (qard)
         each December, a surplus first repays the qard, then is shared: participants' share back
         to the customers, the rest to the company (a performance fee)
       Rules vary between takaful operators and scholars; this is a teaching version. */
    takaful: {
      fees: [0.15, 0.20, 0.25, 0.30, 0.35], fee: 0.25,               // ASSUMED: the wakalah fee, a share of each contribution
      shares: [0.5, 0.7, 0.9], share: 0.7,                             // ASSUMED: participants' share of a surplus
      changeEveryMonths: 12,                                           // fee and surplus share change at most once a year
      cushion: 0.10,                                                   // ASSUMED: the fund keeps 10% of a year's contributions before sharing a surplus
      qardBuffer: 0.03,                                                // a qard tops the fund up to its claims plus 3% of a year's contributions
      // a refund (as a share of contributions) brings more customers and better renewals next year
      refund: { newBiz: 2.0, retention: 0.5, maxNewBiz: 0.15, maxRetention: 0.04, months: 12 },   // ASSUMED
      invest: { name: 'Sukuk and Shariah-approved shares', mean: 0.04, sd: 0.03 },   // ASSUMED: yearly return and swing
      capitalCharge: 0.05,                                             // ASSUMED: the company holds 5% of a year's contributions, to back a qard
      surplusPoints: 4,                                                // ASSUMED: points in a year the fund shares a surplus (small: levels stay on time)
      retakaful: [
        { id: 'none', name: 'No retakaful', text: 'The fund carries every claim itself.', cost: {}, retention: 0, share: 0 },
        { id: 'standard', name: 'Standard retakaful', text: 'Big single claims over RM 150k, and floods once the fund has paid RM 2m in one event.',
          cost: { tcar: 0.03, thome: 0.09 }, retention: 150000, limit: 5000000, share: 0.9, catRetention: 2000000, catLimit: 40000000 },     // ASSUMED
        { id: 'strong', name: 'Strong retakaful', text: 'Claims over RM 50k, and floods from RM 750k in one event.',
          cost: { tcar: 0.05, thome: 0.14 }, retention: 50000, limit: 5000000, share: 0.9, catRetention: 750000, catLimit: 60000000 }      // ASSUMED
      ],
      retakafulDefault: 'standard'
    },

    /* ---------- Solvency and regulator (fictional) ---------- */
    regulator: {
      name: 'Lembaga Penyeliaan Insurans',   // fictional regulator
      short: 'LPI',
      capitalFloor: 2000000,      // ASSUMED minimum required capital, RM
      premiumCharge: 0.20,        // ASSUMED required capital = 20% of yearly premium...
      reserveCharge: 0.15,        // ...plus 15% of claim reserves
      amberRatio: 1.5,            // below 150% solvency: warning letter
      redRatio: 1.2,              // below 120%: formal letter
      breachRatio: 1.0,           // below 100%: breach (cannot buy new licences)
      quartersNegativeCapitalToClose: 2  // capital below zero this many quarter-ends -> licence revoked
    },

    /* ---------- Reinsurance (unlocks at level 35; strong cover at level 40) ---------- */
    reinsurance: {
      unlockLevel: 35,
      margin: 1.1,                // ASSUMED: the reinsurer charges 10% more than it expects to pay back on single claims
      // Batch D: as capital grows, the company keeps more of each claim itself (a higher retention), set each quarter-end.
      // Retention = the largest step not above capitalShare x capital; the limit grows with it. ASSUMED.
      growRetention: { capitalShare: 0.0005, steps: [250000, 500000, 1000000, 2000000, 5000000, 10000000, 20000000], limitTimes: 20 },
      options: [
        { id: 'none',   name: 'No reinsurance', retention: 0, limit: 0, share: 0, catRetention: 0, catLimit: 0, catRate: 0 },
        // ASSUMED: per claim, the reinsurer pays share x (claim - retention), up to limit.
        // For a disaster (flood etc.) it also pays share x (event total - catRetention), up to catLimit.
        // Price: expected single-claim recoveries x margin, plus catRate x premium for the disaster part.
        { id: 'basic',  name: 'Basic cover',  retention: 250000, limit: 5000000,  share: 0.9, catRetention: 3000000, catLimit: 20000000, catRate: 0.01 },
        { id: 'strong', name: 'Strong cover', level: 40, retention: 100000, limit: 10000000, share: 0.9, catRetention: 1500000, catLimit: 40000000, catRate: 0.02 }
      ]
    },

    /* ---------- Company Points and levels ---------- */
    points: {
      surviveQuarter: 10,
      surviveYear: 30,
      profitableQuarter: 20,       // combined ratio < 100%
      veryProfitableQuarter: 10,   // extra if combined ratio < 90%
      profitableGrowth: 15,        // customers grew >= growthThreshold AND profitable
      growthThreshold: 0.02,
      recklessGrowthPenalty: -15,  // grew > 10% while combined ratio > 110%
      fastClaims: 10,              // satisfaction >= 70
      fastClaimsSatisfaction: 70,
      solvencyStrongYear: 30,      // year-end solvency >= 200%
      solvencyOkYear: 15,          // year-end solvency >= 150%
      lossQuarterPenalty: -10      // combined ratio > 115%
    },
    /* ---------- The level ladder (iteration 17) ----------
       About 200 levels in 12 chapters. `pace` = ASSUMED points needed at a few levels; the levels in
       between are spread evenly. Tuned so a sensible player reaches level 50 around year 9, level 100
       around year 19, the last product (level 175) around year 33 and level 200 around year 39.
       Every level gives something: a product, a district permit, reinsurance, a decision card, or
       else an office upgrade, a badge or a small one-off boost (lists below, all ASSUMED). */
    ladder: {
      maxLevel: 200,
      pace: [[1, 0], [30, 1260], [50, 2100], [100, 4880], [175, 8700], [200, 10280]],   // +6% in iteration 24, for the board's points
      // chapter names fit what each chapter unlocks (chapters start at levels 1, 18, 34, 51, 68, 84, 101, 118, 134, 151, 168, 184)
      chapters: ['Opening the doors', 'Beyond private cars', 'A safety net', 'Families and farms', 'Ports and boats',
        'Weathering the monsoon', 'Building Johor', 'Big business', 'The long tail', 'A household name', 'The specialists', 'Mastery'],
      // each office upgrade: the claims team handles 2% more (ASSUMED), and the company moves up in the world
      officeCapacityStep: 0.02,
      // the building on the dashboard: a new stage after this many office upgrades (levels 10, 70, 110, 176)
      officeStages: [{ at: 0, name: 'Shophouse', short: 'Shophouse' }, { at: 1, name: 'Office floor', short: 'One floor' }, { at: 2, name: 'Own building', short: 'Own block' }, { at: 4, name: 'Tower', short: 'Tower' }, { at: 9, name: 'Landmark tower', short: 'Landmark' }],
      officeStageNewBiz: 0.01,                        // ASSUMED: each stage, 1% more new customers (people trust a bigger name)
      offices: ['A second desk in the shophouse', 'The whole shophouse floor', 'A claims counter in Taman Molek', 'A bigger IT room',
        'An office in Mount Austin', 'A customer lounge', 'A training room for agents', 'A call centre in Tebrau', 'A floor in a city-centre tower',
        'A data centre in Senai', 'A second floor in the tower', 'A regional hub in Batu Pahat', 'A conference hall', 'A rooftop sign over the city',
        'A training academy in Iskandar Puteri', 'A disaster-recovery site in Kluang', 'Your own office tower', 'A flagship branch on Jalan Wong Ah Fook',
        'A 24-hour claims centre', 'A head office garden', 'A museum of your first policies', 'A helipad for flood inspections',
        'A research lab for flood maps', 'A second tower', 'A visitors\' gallery'],
      badges: ['First steps', 'Steady quarter', 'Prompt payer', 'Trusted by riders', 'Road warrior', 'Family protector', 'Community partner',
        'Monsoon ready', 'Solid reserves', 'Regulator\'s friend', 'Customer champion', 'Fair claims award', 'Johor favourite', 'Data-driven pricer',
        'Spread-risk pioneer', 'Flood survivor', 'Five-star service', 'Prudent planner', 'Port partner', 'Estate guardian', 'Factory friend',
        'Long-tail master', 'Cyber pioneer', 'Industry leader', 'Hall of fame', 'Gold shield', 'Platinum shield', 'Diamond shield',
        'Silver jubilee', 'Lifetime of service', 'Southern star', 'Pillar of Johor', 'Legend of the Straits'],
      // small rewards (iteration 37): at a level without a bigger reward the player picks 1 of 3: the next one from
      // `boosts` in turn, plus two from `extras`. The test player always takes the first. All ASSUMED, each worth
      // roughly 3-5% of one month's premium; two of the same kind don't add up, the new one replaces the old.
      picksKept: 4,                                   // choices that can wait for you; after that the oldest takes its first option
      boosts: [
        { id: 'news', name: 'A newspaper feature', text: '8% more new customers for 6 months', mods: [{ k: 'newBiz', p: '*', v: 1.08, months: 6 }] },
        { id: 'award', name: 'A customer service award', text: 'Customer satisfaction +2', sat: 2 },
        { id: 'conference', name: 'An agents\' sales conference', text: '5% more new customers for 12 months', mods: [{ k: 'newBiz', p: '*', v: 1.05, months: 12 }] },
        { id: 'letter', name: 'A thank-you letter to customers', text: 'Renewals 1% better for 12 months', mods: [{ k: 'retention', p: '*', v: 1.01, months: 12 }] }
      ],
      extras: [
        { id: 'voucher', name: 'A licence voucher', text: '10% off your next product licence', voucher: 0.10 },
        { id: 'training', name: 'A course for the claims team', text: 'The claims team handles 10% more for 6 months', mods: [{ k: 'capacity', p: '*', v: 1.10, months: 6 }] },
        { id: 'safety', name: 'A road safety week', text: 'New motor claims cost 2% less for 6 months', mods: [{ k: 'sev', p: 'motor', v: 0.98, months: 6 }] },
        { id: 'grant', name: 'A training grant', text: 'Cash: 5% of last month\'s premium, at least RM 5,000', grant: { prem: 0.05, min: 5000 } },
        { id: 'agents', name: 'A new deal with your agents', text: 'Agents\' commission 5% lower for 6 months', mods: [{ k: 'commission', p: '*', v: 0.95, months: 6 }] }
      ]
    },
    // CP needed to REACH each level (index 0 = level 1): worked out from ladder.pace below the config
    levelThresholds: null,

    /* ---------- Seasons (Malaysia flavour) ---------- */
    seasons: {
      monsoonMonths: [10, 11, 0],   // Nov, Dec, Jan (0 = Jan)
      cnyMonth: 1,                  // Chinese New Year, roughly Feb (simplified)
      rayaStartMonth: 2,            // Hari Raya Aidilfitri ~March in 2027...
      rayaDriftDaysPerYear: 11,     // ...and moves ~11 days earlier each year
      schoolHolidayMonths: [5, 11]  // Jun, Dec
    },

    /* ---------- Greater JB areas (all fictional weights) ----------
       The zoomed-in map of greater Johor Bahru. Every area is in the Johor Bahru district
       unless it says otherwise (Kulai and Senai are in Kulai district). */
    areas: [
      // name, lon/lat = rough real position (for the map), weight = share of customers, flood = flood proneness 0-1
      { name: 'JB City Centre',  lon: 103.7610, lat: 1.4600, weight: 1.2, flood: 0.5 },
      { name: 'Larkin',          lon: 103.7420, lat: 1.4960, weight: 0.8, flood: 0.4 },
      { name: 'Tampoi',          lon: 103.7000, lat: 1.4990, weight: 0.8, flood: 0.5 },
      { name: 'Skudai',          lon: 103.6580, lat: 1.5370, weight: 1.1, flood: 0.4 },
      { name: 'Iskandar Puteri', lon: 103.6350, lat: 1.4250, weight: 1.0, flood: 0.3 },
      { name: 'Gelang Patah',    lon: 103.5880, lat: 1.4480, weight: 0.5, flood: 0.3 },
      { name: 'Kulai',           lon: 103.6020, lat: 1.6620, weight: 0.8, flood: 0.6, district: 'kulai' },
      { name: 'Senai',           lon: 103.6460, lat: 1.6010, weight: 0.5, flood: 0.4, district: 'kulai' },
      { name: 'Tebrau',          lon: 103.7880, lat: 1.5430, weight: 0.9, flood: 0.5 },
      { name: 'Ulu Tiram',       lon: 103.8200, lat: 1.5990, weight: 0.6, flood: 0.8 },
      { name: 'Masai',           lon: 103.8790, lat: 1.4930, weight: 0.7, flood: 0.7 },
      { name: 'Pasir Gudang',    lon: 103.9050, lat: 1.4710, weight: 0.8, flood: 0.6 },
      { name: 'Permas Jaya',     lon: 103.8150, lat: 1.4960, weight: 0.6, flood: 0.6 },
      { name: 'Kempas',          lon: 103.7240, lat: 1.5300, weight: 0.6, flood: 0.5 }
    ],

    /* ---------- The 10 districts of Johor (iteration 13) ----------
       Real district names as flavour; every number below is ASSUMED (game design, not data).
       open      = open from the start (Johor Bahru and Kulai: today's customers already live there)
       pop       = size of the personal market, relative to Johor Bahru = 1. New customers per month
                   grow with the open districts' pop (JB + Kulai together count as today's game).
       rivalsAvoid = extra new customers because competitors stay away from a flood-prone district
       risk      = everyday claims compared with Johor Bahru (quieter roads in the country)
       monsoon   = extra claims in the monsoon months (east coast)
       floodHit  = chance a monsoon flood reaches this district; floodDepth = how bad it is there.
                   Every flood reaches Johor Bahru at its old strength (1 x 1.0), and Kulai on average
                   (0.8 x 1.25 = 1), so a game with only those two plays like version 1.
       fee       = one-off cost of opening a branch office; rent = its monthly running cost
       minCapital = capital you must still have after paying the fee
       capitalAdd = extra capital the regulator requires once you trade there (more risk)
       earliest  = the earliest level at which it may be opened
       towns     = places named in claim stories (flavour) */
    districts: [
      { key: 'jb',      name: 'Johor Bahru', open: true, pop: 1.0,  rivalsAvoid: 1.0,  risk: 1.0,  monsoon: 1.0,  floodHit: 1.0,  floodDepth: 1.0,  fee: 0, rent: 0, minCapital: 0, capitalAdd: 0,
        character: 'The city, the Causeway, and the ports and industry of Pasir Gudang and Tanjung Pelepas.', favours: 'All current products; industry and logistics', towns: [] },
      { key: 'kulai',   name: 'Kulai',       open: true, pop: 0.12, rivalsAvoid: 1.0,  risk: 1.0,  monsoon: 1.0,  floodHit: 0.8,  floodDepth: 1.25, fee: 0, rent: 0, minCapital: 0, capitalAdd: 0,
        character: 'Senai airport, logistics parks and oil palm.', favours: 'Warehouse and stock, goods in transit', towns: [] },
      { key: 'pontian', name: 'Pontian',     pop: 0.12, rivalsAvoid: 1.0,  risk: 0.9,  monsoon: 1.05, floodHit: 0.55, floodDepth: 1.4,  fee: 300000, rent: 9000,  minCapital: 6000000,  capitalAdd: 400000,
        character: 'Pineapple farms, fishing villages and a low coast.', favours: 'Crop cover, fishing boats', towns: ['Pontian Kechil', 'Pekan Nanas', 'Benut', 'Kukup'] },
      { key: 'kluang',  name: 'Kluang',      pop: 0.2,  rivalsAvoid: 1.0,  risk: 0.88, monsoon: 1.0,  floodHit: 0.45, floodDepth: 1.2,  fee: 400000, rent: 11000, minCapital: 7500000,  capitalAdd: 500000,
        character: 'An inland farming town among oil palm and rubber.', favours: 'Plantation cover, livestock', towns: ['Kluang town', 'Simpang Renggam', 'Paloh', 'Kahang'] },
      { key: 'bp',      name: 'Batu Pahat',  pop: 0.26, rivalsAvoid: 1.0,  risk: 0.95, monsoon: 1.0,  floodHit: 0.6,  floodDepth: 1.4,  fee: 500000, rent: 12000, minCapital: 9000000,  capitalAdd: 700000,
        character: 'Small factories and traders.', favours: 'Product liability, trade credit', towns: ['Batu Pahat town', 'Yong Peng', 'Parit Raja', 'Semerah'] },
      { key: 'muar',    name: 'Muar',        pop: 0.22, rivalsAvoid: 1.0,  risk: 0.95, monsoon: 1.0,  floodHit: 0.5,  floodDepth: 1.3,  fee: 500000, rent: 12000, minCapital: 13000000, capitalAdd: 700000,
        character: 'Furniture makers and exporters.', favours: 'Product liability, industrial cover', towns: ['Muar town', 'Bakri', 'Pagoh', 'Parit Jawa'] },
      { key: 'mersing', name: 'Mersing',     pop: 0.06, rivalsAvoid: 1.25, risk: 1.0,  monsoon: 1.3,  floodHit: 0.7,  floodDepth: 1.6,  fee: 300000, rent: 8000,  minCapital: 16000000, capitalAdd: 800000,
        character: 'The east-coast monsoon, islands, fishing and tourism.', favours: 'Fishing boats, travel', towns: ['Mersing town', 'Endau', 'Jemaluang', 'Tanjung Leman'] },
      { key: 'tangkak', name: 'Tangkak',     pop: 0.1,  rivalsAvoid: 1.0,  risk: 0.9,  monsoon: 1.0,  floodHit: 0.4,  floodDepth: 1.2,  fee: 250000, rent: 8000,  minCapital: 20000000, capitalAdd: 400000,
        character: 'Textile shops and farmland.', favours: 'Crop cover, small business', towns: ['Tangkak town', 'Sagil', 'Bukit Gambir', 'Grisek'] },
      { key: 'kt',      name: 'Kota Tinggi', pop: 0.14, rivalsAvoid: 1.3,  risk: 0.95, monsoon: 1.15, floodHit: 0.8,  floodDepth: 2.2,  fee: 600000, rent: 11000, minCapital: 24000000, capitalAdd: 1500000,
        character: 'Rivers and serious floods (as in 2006-07), and the Desaru resorts.', favours: 'Plantation cover; a high flood risk', towns: ['Kota Tinggi town', 'Desaru', 'Bandar Penawar', 'Pengerang'] },
      { key: 'segamat', name: 'Segamat',     pop: 0.14, rivalsAvoid: 1.4,  risk: 0.95, monsoon: 1.05, floodHit: 0.85, floodDepth: 2.5,  fee: 600000, rent: 11000, minCapital: 28000000, capitalAdd: 2000000,
        character: 'Inland farming country with serious floods (as in 2006-07).', favours: 'Plantation cover; the highest flood risk', towns: ['Segamat town', 'Labis', 'Buloh Kasap', 'Jementah'] }
    ],
    // ASSUMED: each of these levels gives one district permit (the player chooses where to use it).
    // The default order is the order above (HANDOVER_V2 5.1).
    districtPermitLevels: [20, 34, 48, 60, 66, 76, 84, 96],
    // ASSUMED: Kota Tinggi and Segamat carry the worst flood risk, so they wait for these levels.
    // Iteration 33 (owner's request): Muar, Mersing and Tangkak, far from Johor Bahru, wait for level 60,
    // so the first three permits (levels 20, 34, 48) go to Pontian, Kluang and Batu Pahat.
    districtEarliest: { muar: 60, mersing: 60, tangkak: 60, kt: 84, segamat: 96 },
    districtEarliestWhy: { muar: 'Too far from Johor Bahru', mersing: 'Too far from Johor Bahru', tangkak: 'Too far from Johor Bahru', kt: 'Too flood-prone', segamat: 'Too flood-prone' },

    /* ---------- Products ----------
       freq      = ASSUMED claims per policy per year (before segment risk)
       sev       = ASSUMED claim size: most claims lognormal around `mean` (cv = spread);
                   with chance `largeProb` a claim is large: at least `largeMin`, heavy-tailed (Pareto alpha)
       marketLossRatio = ASSUMED the share of premium competitors expect to pay out in claims.
                   The market price is worked out from this, so changing freq/sev keeps prices sensible.
       settleMonths = ASSUMED average months from report to payment
       reportLagMonths = ASSUMED average months from accident to the claim being reported (long tail)
       elasticity = how strongly customers react to price (higher = more price-sensitive)
       retention  = ASSUMED share renewing each year at market price
       newPerMonth = ASSUMED new customers per month at market price, level 1
       unit       = what one "policy" means
    */
    products: [
      {
        key: 'car', name: 'Private car (comprehensive)', short: 'Car', level: 1, licenceFee: 0, minCapital: 0,
        unit: 'car', freq: 0.12,
        sev: { mean: 4500, cv: 1.0, largeProb: 0.02, largeMin: 40000, alpha: 2.5, cap: 600000 },
        marketLossRatio: 0.67, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 2, reportLagMonths: 0, elasticity: 2.5, retention: 0.85, newPerMonth: 95,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.25, raya: 1.15, cny: 1.1, school: 1.05 },
        segments: [
          { name: 'Young drivers (under 26)', risk: 1.6, share: 0.25 },
          { name: 'Family drivers', risk: 1.0, share: 0.5 },
          { name: 'Experienced drivers (50+)', risk: 0.8, share: 0.25 }
        ],
        items: ['Compact hatchback', 'Sedan', 'MPV', 'SUV', 'Pickup'],
        causes: ['Collision', 'Collision', 'Collision', 'Windscreen', 'Theft', 'Fire']
      },
      {
        key: 'moto', name: 'Motorcycle', short: 'Motorcycle', level: 6, licenceFee: 150000, minCapital: 3500000,
        unit: 'motorcycle', freq: 0.20,
        sev: { mean: 900, cv: 1.5, largeProb: 0.012, largeMin: 25000, alpha: 2.3, cap: 400000 },
        marketLossRatio: 0.69, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 3, reportLagMonths: 0, elasticity: 3.0, retention: 0.80, newPerMonth: 180,
        commission: 0.10, fraudRate: 0.03,
        seasonality: { monsoon: 1.3, raya: 1.2, cny: 1.05, school: 1.0 },
        segments: [
          { name: 'Delivery riders', risk: 1.7, share: 0.3 },
          { name: 'Commuters', risk: 1.0, share: 0.5 },
          { name: 'Weekend riders', risk: 0.7, share: 0.2 }
        ],
        items: ['Kapcai 110cc', 'Scooter', 'Sport bike 250cc', 'Delivery bike'],
        causes: ['Collision', 'Collision', 'Rider injury', 'Theft', 'Skid']
      },
      {
        key: 'tpo', name: 'Third-party-only car cover', short: 'Third-party car', level: 12, licenceFee: 200000, minCapital: 4500000,
        unit: 'car', freq: 0.05,
        sev: { mean: 3000, cv: 1.2, largeProb: 0.02, largeMin: 50000, alpha: 2.2, cap: 1500000 },
        marketLossRatio: 0.69, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 5, reportLagMonths: 1, elasticity: 4.0, retention: 0.78, newPerMonth: 120,
        commission: 0.08, fraudRate: 0.04,
        seasonality: { monsoon: 1.1, raya: 1.2, cny: 1.1, school: 1.05 },
        segments: [
          { name: 'Older cars (10+ years)', risk: 1.2, share: 0.6 },
          { name: 'Budget drivers', risk: 1.0, share: 0.4 }
        ],
        items: ['Older sedan', 'Older hatchback', 'Older MPV'],
        causes: ['Third-party vehicle damage', 'Third-party injury', 'Property damage']
      },
      {
        key: 'fleet', name: 'Commercial vehicles and fleets', short: 'Fleets', level: 18, licenceFee: 400000, minCapital: 5000000,
        unit: 'fleet', freq: 1.5,
        sev: { mean: 8000, cv: 1.1, largeProb: 0.03, largeMin: 80000, alpha: 2.0, cap: 3000000 },
        marketLossRatio: 0.70, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 3, reportLagMonths: 0, elasticity: 1.8, retention: 0.88, newPerMonth: 7,
        commission: 0.12, fraudRate: 0.02,
        seasonality: { monsoon: 1.3, raya: 1.1, cny: 1.05, school: 1.0 },
        segments: [
          { name: 'Logistics fleets', risk: 1.3, share: 0.5 },
          { name: 'Company car fleets', risk: 0.9, share: 0.5 }
        ],
        items: ['Lorry', 'Van', 'Prime mover', 'Company sedan'],
        causes: ['Collision', 'Cargo-vehicle accident', 'Third-party injury', 'Theft']
      },
      {
        key: 'pa', name: 'Personal accident', short: 'Personal accident', level: 30, licenceFee: 300000, minCapital: 6000000,
        unit: 'person', freq: 0.03,
        sev: { mean: 5000, cv: 0.8, largeProb: 0.05, largeMin: 50000, alpha: 3.0, cap: 500000 },
        marketLossRatio: 0.57, marketInflation: 0.02, claimInflation: 0.03,
        settleMonths: 2, reportLagMonths: 0, elasticity: 2.0, retention: 0.85, newPerMonth: 160,
        commission: 0.20, fraudRate: 0.02,
        seasonality: { monsoon: 1.05, raya: 1.1, cny: 1.05, school: 1.1 },
        segments: [
          { name: 'Office workers', risk: 0.8, share: 0.6 },
          { name: 'Manual workers', risk: 1.5, share: 0.4 }
        ],
        items: ['Individual plan', 'Family plan'],
        causes: ['Accidental injury', 'Fracture', 'Hospitalisation', 'Permanent disability']
      },
      {
        key: 'home', name: 'Householder / fire', short: 'Home & fire', level: 44, licenceFee: 800000, minCapital: 8000000,
        unit: 'home', freq: 0.015,
        sev: { mean: 6000, cv: 1.0, largeProb: 0.08, largeMin: 150000, alpha: 1.8, cap: 2500000 },
        marketLossRatio: 0.57, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 3, reportLagMonths: 0, elasticity: 2.0, retention: 0.88, newPerMonth: 110,
        commission: 0.15, fraudRate: 0.02,
        seasonality: { monsoon: 1.4, raya: 1.0, cny: 1.15, school: 1.0 },
        segments: [
          { name: 'Landed houses', risk: 1.2, share: 0.5 },
          { name: 'Condominiums', risk: 0.7, share: 0.5 }
        ],
        items: ['Terrace house', 'Semi-D', 'Condominium', 'Shophouse'],
        causes: ['Fire', 'Burst pipe', 'Burglary', 'Storm damage', 'Electrical fire']
      },
      {
        key: 'travel', name: 'Travel', short: 'Travel', level: 50, licenceFee: 400000, minCapital: 9000000,
        unit: 'traveller (annual)', freq: 0.05,
        sev: { mean: 1500, cv: 1.2, largeProb: 0.01, largeMin: 50000, alpha: 2.5, cap: 1000000 },
        marketLossRatio: 0.57, marketInflation: 0.03, claimInflation: 0.05,
        settleMonths: 2, reportLagMonths: 0, elasticity: 3.0, retention: 0.70, newPerMonth: 220,
        commission: 0.25, fraudRate: 0.03,
        // travel is strongly seasonal: both sales and claims spike in holidays
        seasonality: { monsoon: 1.0, raya: 1.8, cny: 1.7, school: 1.6 },
        salesSeasonal: true,
        segments: [
          { name: 'Families', risk: 1.0, share: 0.5 },
          { name: 'Business travellers', risk: 0.8, share: 0.3 },
          { name: 'Seniors', risk: 1.8, share: 0.2 }
        ],
        items: ['Asia trip', 'Worldwide trip', 'Umrah trip', 'Singapore day trips'],
        causes: ['Flight delay', 'Lost baggage', 'Overseas medical', 'Trip cancellation']
      },
      {
        key: 'health', name: 'Health / medical card', short: 'Medical card', level: 62, licenceFee: 1200000, minCapital: 12000000,
        unit: 'member', freq: 0.25,
        sev: { mean: 3500, cv: 1.0, largeProb: 0.03, largeMin: 60000, alpha: 2.5, cap: 1500000 },
        // medical inflation: costs climb faster than the market raises prices
        marketLossRatio: 0.77, marketInflation: 0.07, claimInflation: 0.10,
        settleMonths: 1, reportLagMonths: 1, elasticity: 1.6, retention: 0.88, newPerMonth: 90,
        commission: 0.12, fraudRate: 0.03,
        seasonality: { monsoon: 1.15, raya: 1.0, cny: 1.0, school: 1.0 },
        segments: [
          { name: 'Young adults', risk: 0.6, share: 0.4 },
          { name: 'Families', risk: 1.0, share: 0.4 },
          { name: 'Over 55', risk: 2.0, share: 0.2 }
        ],
        items: ['Basic medical card', 'Premium medical card'],
        causes: ['Hospital admission', 'Surgery', 'Dengue treatment', 'Outpatient cancer care']
      },
      {
        key: 'marine', name: 'Marine cargo (port of Johor)', short: 'Marine cargo', level: 80, licenceFee: 1500000, minCapital: 16000000,
        unit: 'shipper', freq: 0.2,
        sev: { mean: 20000, cv: 1.2, largeProb: 0.1, largeMin: 300000, alpha: 1.6, cap: 8000000 },
        marketLossRatio: 0.62, marketInflation: 0.03, claimInflation: 0.03,
        settleMonths: 4, reportLagMonths: 1, elasticity: 1.5, retention: 0.85, newPerMonth: 6,
        commission: 0.12, fraudRate: 0.02,
        seasonality: { monsoon: 1.4, raya: 1.0, cny: 1.0, school: 1.0 },
        segments: [
          { name: 'Electronics exporters', risk: 1.2, share: 0.4 },
          { name: 'Palm oil & commodities', risk: 0.9, share: 0.6 }
        ],
        items: ['Container cargo', 'Bulk cargo', 'Tanker cargo'],
        causes: ['Cargo damage', 'Container lost', 'Water damage', 'Theft at port']
      },
      {
        key: 'eng', name: 'Engineering / construction', short: 'Engineering', level: 100, licenceFee: 2000000, minCapital: 22000000,
        unit: 'project', freq: 0.3,
        sev: { mean: 30000, cv: 1.3, largeProb: 0.08, largeMin: 500000, alpha: 1.7, cap: 12000000 },
        marketLossRatio: 0.62, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 18, reportLagMonths: 6, elasticity: 1.5, retention: 0.6, newPerMonth: 4,
        commission: 0.10, fraudRate: 0.01,
        seasonality: { monsoon: 1.3, raya: 1.0, cny: 1.0, school: 1.0 },
        segments: [
          { name: 'Residential projects', risk: 0.9, share: 0.6 },
          { name: 'Industrial & port works', risk: 1.3, share: 0.4 }
        ],
        items: ['Condo tower', 'Factory build', 'Road works', 'Port extension'],
        causes: ['Structural collapse', 'Flood on site', 'Machinery breakdown', 'Third-party damage']
      },
      {
        key: 'wc', name: "Workmen's compensation", short: "Workmen's comp", level: 122, licenceFee: 2000000, minCapital: 28000000,
        unit: 'employer', freq: 0.8,
        sev: { mean: 8000, cv: 1.0, largeProb: 0.04, largeMin: 150000, alpha: 2.2, cap: 2000000 },
        marketLossRatio: 0.67, marketInflation: 0.03, claimInflation: 0.05,
        settleMonths: 24, reportLagMonths: 3, elasticity: 1.4, retention: 0.88, newPerMonth: 8,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.1, raya: 1.0, cny: 1.0, school: 1.0 },
        segments: [
          { name: 'Construction contractors', risk: 1.6, share: 0.4 },
          { name: 'Factories', risk: 1.0, share: 0.4 },
          { name: 'Plantations', risk: 1.2, share: 0.2 }
        ],
        items: ['Construction crew', 'Factory workforce', 'Estate workers'],
        causes: ['Workplace injury', 'Fall from height', 'Machinery injury', 'Occupational illness']
      },

      /* ---------- Agriculture (iteration 14) ----------
         Every number in this family is ASSUMED. These products are tied to districts:
         needs   = sold only once at least one of these districts is open
         where   = how many new customers each open district brings (newPerMonth is per 1.0 of weight)
         Until the 200-level ladder (iteration 17) they all unlock at level 12. */
      {
        key: 'plant', family: 'agriculture', name: 'Plantation cover (oil palm and rubber)', short: 'Plantation', level: 86, licenceFee: 1200000, minCapital: 18000000,
        unit: 'estate', freq: 0.22,
        sev: { mean: 45000, cv: 1.3, largeProb: 0.06, largeMin: 400000, alpha: 1.8, cap: 6000000 },
        marketLossRatio: 0.52, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 4, reportLagMonths: 1, elasticity: 1.5, retention: 0.86, newPerMonth: 1.6,
        commission: 0.10, fraudRate: 0.01,
        seasonality: { monsoon: 1.5, raya: 1.0, cny: 1.0, school: 1.0 },
        needs: ['kluang', 'kt', 'segamat'],
        where: { kluang: 1.0, kt: 0.9, segamat: 1.1, kulai: 0.3, mersing: 0.4, bp: 0.3, muar: 0.3, tangkak: 0.4, pontian: 0.2 },
        segments: [
          { name: 'Oil palm estates', risk: 1.0, share: 0.65 },
          { name: 'Rubber estates', risk: 1.15, share: 0.35 }
        ],
        items: ['oil palm block', 'rubber block', 'mill', 'seedling nursery'],
        causes: ['Estate fire', 'Windstorm damage', 'Estate flooding', 'Lightning strike']
      },
      {
        key: 'crop', family: 'agriculture', name: 'Smallholder crop cover', short: 'Crop cover', level: 56, licenceFee: 500000, minCapital: 10000000,
        unit: 'farm', freq: 0.10,
        sev: { mean: 5000, cv: 0.9, largeProb: 0.01, largeMin: 40000, alpha: 2.5, cap: 250000 },
        // thin margins: in real life crop insurance is rare and mostly government-backed
        marketLossRatio: 0.62, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 3, reportLagMonths: 1, elasticity: 2.2, retention: 0.75, newPerMonth: 30,
        commission: 0.08, fraudRate: 0.03,
        seasonality: { monsoon: 1.3, raya: 1.0, cny: 1.0, school: 1.0 },
        needs: ['pontian', 'tangkak'],
        where: { pontian: 1.0, tangkak: 0.8, kluang: 0.3, segamat: 0.4, muar: 0.3, bp: 0.3, kulai: 0.2 },
        segments: [
          { name: 'Pineapple farms', risk: 1.0, share: 0.4 },
          { name: 'Durian orchards', risk: 0.9, share: 0.3 },
          { name: 'Vegetable growers', risk: 1.25, share: 0.3 }
        ],
        items: ['pineapple farm', 'durian orchard', 'vegetable plot', 'banana farm'],
        causes: ['Crop failure', 'Crop flooding', 'Pest damage', 'Storm damage to crops']
      },
      {
        key: 'stock', family: 'agriculture', name: 'Livestock and aquaculture', short: 'Livestock & fish farms', level: 93, licenceFee: 800000, minCapital: 20000000,
        unit: 'farm', freq: 0.14,
        sev: { mean: 22000, cv: 1.2, largeProb: 0.04, largeMin: 200000, alpha: 2.0, cap: 2000000 },
        marketLossRatio: 0.57, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 3, reportLagMonths: 0, elasticity: 1.8, retention: 0.82, newPerMonth: 5,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.2, raya: 1.0, cny: 1.0, school: 1.0 },
        needs: ['kluang', 'pontian', 'muar'],
        where: { kluang: 1.0, pontian: 0.6, muar: 0.5, bp: 0.4, segamat: 0.3, mersing: 0.3, kulai: 0.2 },
        segments: [
          { name: 'Poultry farms', risk: 1.1, share: 0.5 },
          { name: 'Fish and prawn ponds', risk: 0.95, share: 0.5 }
        ],
        items: ['broiler farm', 'layer farm', 'prawn pond', 'fish cage farm'],
        causes: ['Disease loss', 'Pond flooding', 'Power failure', 'Water pollution']
      },
      {
        key: 'boat', family: 'agriculture', name: 'Fishing boat cover', short: 'Fishing boats', level: 68, licenceFee: 600000, minCapital: 13000000,
        unit: 'boat', freq: 0.17,
        sev: { mean: 11000, cv: 1.2, largeProb: 0.03, largeMin: 150000, alpha: 2.0, cap: 1500000 },
        // most claims come in the monsoon, when boats are caught out or wrecked at their moorings
        marketLossRatio: 0.48, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 2, reportLagMonths: 0, elasticity: 2.0, retention: 0.8, newPerMonth: 9,
        commission: 0.10, fraudRate: 0.03,
        seasonality: { monsoon: 2.2, raya: 1.0, cny: 1.0, school: 1.0 },
        needs: ['mersing', 'pontian'],
        where: { mersing: 1.2, pontian: 1.0, kt: 0.5, muar: 0.3, bp: 0.3, jb: 0.15 },
        segments: [
          { name: 'Inshore boats', risk: 1.0, share: 0.65 },
          { name: 'Deep-sea trawlers', risk: 1.3, share: 0.35 }
        ],
        items: ['inshore sampan', 'fibreglass boat', 'trawler', 'nets and engine'],
        causes: ['Boat wrecked in storm', 'Engine failure at sea', 'Collision at sea', 'Nets lost']
      },

      /* ---------- Industry and logistics (iteration 15) ----------
         Every number in this family is ASSUMED. Johor Bahru and Kulai are the industrial heart of
         the state, so most of these can be sold from the start; other districts add customers.
         Until the 200-level ladder (iteration 17) they all unlock at level 12. */
      {
        key: 'iar', family: 'industry', name: 'Industrial all risks', short: 'Industrial all risks', level: 130, licenceFee: 2500000, minCapital: 30000000,
        unit: 'plant', freq: 0.12,
        sev: { mean: 70000, cv: 1.4, largeProb: 0.07, largeMin: 1000000, alpha: 1.7, cap: 20000000 },
        marketLossRatio: 0.55, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 6, reportLagMonths: 1, elasticity: 1.4, retention: 0.86, newPerMonth: 1.4,
        commission: 0.10, fraudRate: 0.01,
        seasonality: { monsoon: 1.2, raya: 1.0, cny: 1.0, school: 1.0 },
        where: { jb: 1.0, kulai: 0.4, muar: 0.5, bp: 0.5, kluang: 0.2, kt: 0.3 },
        segments: [
          { name: 'Factories', risk: 1.0, share: 0.65 },
          { name: 'Petrochemical and heavy plants', risk: 1.4, share: 0.35 }
        ],
        items: ['electronics factory', 'food processing plant', 'furniture factory', 'refinery unit'],
        causes: ['Factory fire', 'Explosion', 'Machinery breakdown', 'Flood damage to factory']
      },
      {
        // Sold alongside property cover: a big fire or flood at an insured factory or warehouse
        // often brings a second claim, for the profit lost while the business is shut.
        key: 'bi', family: 'industry', name: 'Business interruption', short: 'Business interruption', level: 138, licenceFee: 1500000, minCapital: 32000000,
        unit: 'business', freq: 0.02,
        sev: { mean: 60000, cv: 1.2, largeProb: 0.05, largeMin: 800000, alpha: 1.8, cap: 10000000 },
        marketLossRatio: 0.5, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 8, reportLagMonths: 2, elasticity: 1.5, retention: 0.86, newPerMonth: 1.2,
        commission: 0.10, fraudRate: 0.01,
        seasonality: { monsoon: 1.0, raya: 1.0, cny: 1.0, school: 1.0 },
        needsProduct: ['iar', 'ware'],
        // linked claims: a property claim of at least `min` brings a BI claim with this chance
        // (scaled by how many property customers also hold BI), sized at `ratio` x the property loss
        link: { from: ['iar', 'ware'], min: 50000, ratio: 0.6, spread: 0.5, maxChance: 0.8 },
        where: { jb: 1.0, kulai: 0.6, muar: 0.4, bp: 0.4, kluang: 0.2, kt: 0.2 },
        segments: [
          { name: 'Manufacturers', risk: 1.0, share: 0.6 },
          { name: 'Logistics and trading firms', risk: 0.9, share: 0.4 }
        ],
        items: ['factory', 'warehouse operation', 'trading business'],
        causes: ['Business shut after a fire', 'Business shut after a flood', 'Supplier fire', 'Power grid failure']
      },
      {
        key: 'ware', family: 'industry', name: 'Warehouse and stock', short: 'Warehouse & stock', level: 38, licenceFee: 1000000, minCapital: 7000000,
        unit: 'warehouse', freq: 0.09,
        sev: { mean: 30000, cv: 1.3, largeProb: 0.05, largeMin: 500000, alpha: 1.7, cap: 8000000 },
        marketLossRatio: 0.55, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 4, reportLagMonths: 0, elasticity: 1.6, retention: 0.85, newPerMonth: 3.5,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.2, raya: 1.0, cny: 1.0, school: 1.0 },
        where: { kulai: 1.0, jb: 0.8, bp: 0.3, muar: 0.3, kluang: 0.2 },
        segments: [
          { name: 'Logistics hubs', risk: 1.0, share: 0.6 },
          { name: 'Retail and food stores', risk: 1.1, share: 0.4 }
        ],
        items: ['logistics warehouse', 'cold store', 'distribution centre', 'stock room'],
        causes: ['Warehouse fire', 'Stock theft', 'Roof collapse', 'Flood damage to stock']
      },
      {
        key: 'git', family: 'industry', name: 'Goods in transit', short: 'Goods in transit', level: 24, licenceFee: 500000, minCapital: 5500000,
        unit: 'haulier', freq: 0.8,
        sev: { mean: 6000, cv: 1.3, largeProb: 0.02, largeMin: 80000, alpha: 2.2, cap: 1000000 },
        marketLossRatio: 0.62, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 2, reportLagMonths: 0, elasticity: 2.2, retention: 0.8, newPerMonth: 10,
        commission: 0.10, fraudRate: 0.04,
        seasonality: { monsoon: 1.15, raya: 1.15, cny: 1.1, school: 1.0 },
        where: { jb: 1.0, kulai: 0.8, bp: 0.25, muar: 0.25, kluang: 0.25, segamat: 0.15, pontian: 0.1, tangkak: 0.1, kt: 0.1, mersing: 0.05 },
        segments: [
          { name: 'Local hauliers', risk: 1.0, share: 0.6 },
          { name: 'Cross-border hauliers (Causeway)', risk: 1.3, share: 0.4 }
        ],
        items: ['lorry load', 'container load', 'van load'],
        causes: ['Cargo theft', 'Lorry accident', 'Goods damaged in handling', 'Hijacked lorry']
      },
      {
        key: 'plantm', family: 'industry', name: 'Plant and machinery', short: 'Plant & machinery', level: 107, licenceFee: 800000, minCapital: 24000000,
        unit: 'machine fleet', freq: 0.28,
        sev: { mean: 35000, cv: 1.3, largeProb: 0.06, largeMin: 400000, alpha: 1.7, cap: 5000000 },
        marketLossRatio: 0.56, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 5, reportLagMonths: 1, elasticity: 1.5, retention: 0.82, newPerMonth: 3,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.2, raya: 1.0, cny: 1.0, school: 1.0 },
        where: { jb: 1.0, kulai: 0.4, bp: 0.3, muar: 0.3, kluang: 0.3, kt: 0.3 },
        segments: [
          { name: 'Construction plant hire', risk: 1.2, share: 0.5 },
          { name: 'Port and factory machinery', risk: 0.9, share: 0.5 }
        ],
        items: ['tower crane', 'excavator', 'mobile crane', 'forklift fleet'],
        causes: ['Crane collapse', 'Excavator overturned', 'Machinery breakdown', 'Theft of equipment']
      },
      {
        // Claims follow the economy, not the weather: see `economy` below and the recession shock.
        key: 'credit', family: 'industry', name: 'Trade credit', short: 'Trade credit', level: 160, licenceFee: 1500000, minCapital: 36000000,
        unit: 'trader', freq: 0.05,
        sev: { mean: 40000, cv: 1.5, largeProb: 0.05, largeMin: 400000, alpha: 1.8, cap: 6000000 },
        marketLossRatio: 0.5, marketInflation: 0.03, claimInflation: 0.03,
        settleMonths: 6, reportLagMonths: 2, elasticity: 1.6, retention: 0.8, newPerMonth: 3.5,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.0, raya: 1.0, cny: 1.0, school: 1.0 },
        economy: true,
        where: { jb: 1.0, bp: 1.0, muar: 0.7, kulai: 0.3, kluang: 0.2 },
        segments: [
          { name: 'Exporters', risk: 1.1, share: 0.5 },
          { name: 'Wholesalers', risk: 1.0, share: 0.5 }
        ],
        items: ['furniture exporter', 'electronics supplier', 'food wholesaler', 'textile trader'],
        causes: ['Buyer went bust', 'Buyer paid very late', 'Overseas buyer defaulted']
      },

      /* ---------- Liability and financial (iteration 16) ----------
         Every number in this family is ASSUMED. Liability claims are "long tail": the accident
         or mistake happens now, but the claim is often reported years later (reportLagMonths is
         the average wait) and takes years more to settle. Cyber is the opposite: quick claims,
         but almost no history to price from, so each game draws its own true cyber risk
         (`uncertain`: between 0.65 and 1.45 times what the market expects, from the seed).
         Until the 200-level ladder (iteration 17) they all unlock at level 12. */
      {
        key: 'pl', family: 'liability', name: 'Public liability', short: 'Public liability', level: 74, licenceFee: 800000, minCapital: 14000000,
        unit: 'business', freq: 0.04,
        sev: { mean: 25000, cv: 1.5, largeProb: 0.03, largeMin: 300000, alpha: 1.9, cap: 5000000 },
        marketLossRatio: 0.6, marketInflation: 0.04, claimInflation: 0.05,
        settleMonths: 30, reportLagMonths: 18, elasticity: 1.3, retention: 0.86, newPerMonth: 7,
        commission: 0.12, fraudRate: 0.04,
        seasonality: { monsoon: 1.1, raya: 1.1, cny: 1.1, school: 1.0 },
        where: { jb: 1.0, kulai: 0.5, bp: 0.5, muar: 0.5, kluang: 0.4, pontian: 0.3, segamat: 0.3, tangkak: 0.2, kt: 0.3, mersing: 0.2 },
        segments: [
          { name: 'Shops and restaurants', risk: 1.0, share: 0.6 },
          { name: 'Malls, venues and events', risk: 1.3, share: 0.4 }
        ],
        items: ['restaurant', 'shopping mall', 'night market stall', 'concert venue', 'hotel'],
        causes: ['Customer slipped on a wet floor', 'Injury at an event', 'Falling signboard', 'Food poisoning']
      },
      {
        key: 'prodl', family: 'liability', name: 'Product liability', short: 'Product liability', level: 114, licenceFee: 1200000, minCapital: 26000000,
        unit: 'manufacturer', freq: 0.02,
        sev: { mean: 60000, cv: 1.8, largeProb: 0.04, largeMin: 800000, alpha: 1.6, cap: 15000000 },
        marketLossRatio: 0.55, marketInflation: 0.04, claimInflation: 0.05,
        settleMonths: 36, reportLagMonths: 24, elasticity: 1.3, retention: 0.88, newPerMonth: 3,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.0, raya: 1.0, cny: 1.0, school: 1.0 },
        where: { muar: 1.2, bp: 0.8, jb: 0.6, kulai: 0.5, kluang: 0.3, tangkak: 0.3 },
        segments: [
          { name: 'Furniture makers', risk: 1.0, share: 0.5 },
          { name: 'Food and electrical exporters', risk: 1.2, share: 0.5 }
        ],
        items: ['furniture maker', 'snack maker', 'electrical goods maker', 'toy importer'],
        causes: ['Faulty product injury', 'Product recall', 'Furniture collapse', 'Contaminated food'],
        // the causes that fit each item, so a snack maker never has a furniture collapse
        itemCauses: [['Furniture collapse', 'Product recall'], ['Contaminated food', 'Product recall'],
          ['Faulty product injury', 'Product recall'], ['Faulty product injury', 'Product recall']]
      },
      {
        key: 'cyber', family: 'liability', name: 'Cyber', short: 'Cyber', level: 175, licenceFee: 1500000, minCapital: 40000000,
        unit: 'business', freq: 0.06,
        sev: { mean: 45000, cv: 1.6, largeProb: 0.03, largeMin: 500000, alpha: 1.7, cap: 8000000 },
        marketLossRatio: 0.55, marketInflation: 0.04, claimInflation: 0.06,
        settleMonths: 6, reportLagMonths: 2, elasticity: 1.5, retention: 0.84, newPerMonth: 4,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.0, raya: 1.0, cny: 1.0, school: 1.0 },
        uncertain: { min: 0.65, max: 1.45 },
        where: { jb: 1.0, kulai: 0.4, bp: 0.3, muar: 0.3, kluang: 0.3 },
        segments: [
          { name: 'Small businesses', risk: 1.0, share: 0.6 },
          { name: 'Clinics, schools and online shops', risk: 1.3, share: 0.4 }
        ],
        items: ['online shop', 'private clinic', 'tuition centre', 'logistics office', 'law firm'],
        causes: ['Ransomware attack', 'Customer data leak', 'Hacked payment email', 'Website taken down']
      },
      {
        key: 'pi', family: 'liability', name: 'Professional indemnity', short: 'Professional indemnity', level: 148, licenceFee: 1000000, minCapital: 34000000,
        unit: 'professional firm', freq: 0.03,
        sev: { mean: 70000, cv: 1.4, largeProb: 0.04, largeMin: 600000, alpha: 1.8, cap: 10000000 },
        marketLossRatio: 0.6, marketInflation: 0.04, claimInflation: 0.05,
        settleMonths: 30, reportLagMonths: 30, elasticity: 1.2, retention: 0.9, newPerMonth: 4,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.0, raya: 1.0, cny: 1.0, school: 1.0 },
        where: { jb: 1.0, kulai: 0.3, bp: 0.4, muar: 0.4, kluang: 0.4, segamat: 0.2 },
        segments: [
          { name: 'Clinics and doctors', risk: 1.2, share: 0.4 },
          { name: 'Engineers and architects', risk: 1.1, share: 0.3 },
          { name: 'Accountants and lawyers', risk: 0.8, share: 0.3 }
        ],
        items: ['clinic', 'engineering firm', 'architect', 'accounting firm', 'law firm'],
        causes: ['Medical negligence', 'Design error', 'Accounting mistake', 'Wrong legal advice'],
        itemCauses: [['Medical negligence'], ['Design error'], ['Design error'], ['Accounting mistake'], ['Wrong legal advice']]
      },
      /* ---------- Takaful (car: iteration 25, home: iteration 26) ----------
         Islamic insurance, simplified. The customers' contributions go into a fund that belongs to
         them (the participants' risk fund); the company runs it for a fee (wakalah, see `takaful` below)
         and pays the agents' commission out of that fee. Claims are paid from the fund, not by the company.
         Takaful customers are a market of their own (they want a Shariah-compliant product), so these
         products do not take customers from Car or Home. Every number here is ASSUMED. */
      {
        key: 'tcar', family: 'takaful', takaful: true, minYear: 10, name: 'Takaful car (comprehensive)', short: 'Takaful car', level: 50, licenceFee: 1000000, minCapital: 15000000,
        unit: 'car', freq: 0.12,
        sev: { mean: 4500, cv: 1.0, largeProb: 0.02, largeMin: 40000, alpha: 2.5, cap: 600000 },
        marketLossRatio: 0.62, marketInflation: 0.03, claimInflation: 0.035,
        settleMonths: 2, reportLagMonths: 0, elasticity: 2.2, retention: 0.87, newPerMonth: 40,
        commission: 0.10, fraudRate: 0.02,
        seasonality: { monsoon: 1.25, raya: 1.15, cny: 1.1, school: 1.05 },
        segments: [
          { name: 'Young drivers (under 26)', risk: 1.6, share: 0.25 },
          { name: 'Family drivers', risk: 1.0, share: 0.5 },
          { name: 'Experienced drivers (50+)', risk: 0.8, share: 0.25 }
        ],
        items: ['Compact hatchback', 'Sedan', 'MPV', 'SUV', 'Pickup'],
        causes: ['Collision', 'Collision', 'Collision', 'Windscreen', 'Theft', 'Fire']
      },
      {
        key: 'thome', family: 'takaful', takaful: true, minYear: 10, needsProduct: ['tcar'], name: 'Takaful home (houseowner / fire)', short: 'Takaful home', level: 62, licenceFee: 800000, minCapital: 18000000,
        unit: 'home', freq: 0.015,
        sev: { mean: 6000, cv: 1.0, largeProb: 0.08, largeMin: 150000, alpha: 1.8, cap: 2500000 },
        marketLossRatio: 0.56, marketInflation: 0.03, claimInflation: 0.04,
        settleMonths: 3, reportLagMonths: 0, elasticity: 1.8, retention: 0.89, newPerMonth: 45,
        commission: 0.15, fraudRate: 0.02,
        seasonality: { monsoon: 1.4, raya: 1.0, cny: 1.15, school: 1.0 },
        segments: [
          { name: 'Landed houses', risk: 1.2, share: 0.5 },
          { name: 'Condominiums', risk: 0.7, share: 0.5 }
        ],
        items: ['Terrace house', 'Semi-D', 'Condominium', 'Shophouse'],
        causes: ['Fire', 'Burst pipe', 'Burglary', 'Storm damage', 'Electrical fire']
      }
    ],

    /* ---------- The economy (iteration 15) ----------
       ASSUMED, illustrative: a slow boom-and-bust cycle of about 8 years. Trade credit claims rise
       and fall with it (up to 40% above or below normal); a recession shock makes things worse.
       Each game starts at a different point of the cycle (taken from its seed). */
    economy: { periodMonths: 96, swing: 0.4 },

    /* ---------- More luck (iteration 27) ----------
       Three kinds of chance the owner asked for, all ASSUMED and illustrative. All three are drawn
       each December for the coming year, from the game's own dice (so replays stay exact).
       1. cycle: the market's mood. In a SOFT market rivals chase customers and charge less; in a
          HARD market (often after big losses) everyone charges more. The market price moves
          1 point a month towards the new level, so a change takes about half a year to arrive.
          `move` = the chance each December of moving from one mood to another.
       2. jumps: once in a while one kind of claim suddenly costs more for good (dearer car parts,
          hospital bills, building materials). New claims cost more; open claims keep their agreed
          quotes. Rivals' prices follow over
          the next 12 months, so a company that reprices at once suffers least.
       3. yearLuck: every product has a good or bad year: claims come 0.87 to 1.15 times as often as
          usual. Nobody knows it in advance; the annual report says which products were lucky. */
    luck: {
      cycle: {
        firstYear: 2,
        price: { soft: 0.95, normal: 1, hard: 1.07 },                     // ASSUMED: market price vs. normal
        move: { normal: { soft: 0.18, hard: 0.12 }, soft: { normal: 0.4, hard: 0.05 }, hard: { normal: 0.45, soft: 0.05 } }, // ASSUMED
        stepPerMonth: 0.01,
        afterBadYearHard: 0.08    // ASSUMED: extra chance of a hard market after a flood year
      },
      jumps: {
        firstYear: 6, chance: 0.15, catchUpMonths: 12,                        // ASSUMED: about one jump every 7 years from year 6; rivals' prices follow within a year
        groups: [
          { id: 'parts', keys: ['car', 'moto', 'fleet', 'tpo', 'tcar'], min: 0.05, max: 0.12, // ASSUMED
            news: 'The ringgit weakens: imported car parts cost {pct} more', why: 'imported car parts cost more' },
          { id: 'medical', keys: ['health', 'pa', 'travel'], min: 0.06, max: 0.14,             // ASSUMED
            news: 'Private hospitals raise their charges: medical claims cost {pct} more', why: 'hospital charges rose' },
          { id: 'building', keys: ['home', 'thome', 'ware', 'iar', 'eng', 'plantm'], min: 0.05, max: 0.1, // ASSUMED
            news: 'Steel and cement prices jump: repairing buildings costs {pct} more', why: 'building materials cost more' }
        ]
      },
      yearLuck: { sd: 0.06, min: 0.87, max: 1.15, noteAbove: 0.06 }               // ASSUMED
    },

    /* ---------- Shock events ----------
       prob = ASSUMED chance per month (inSeasonProb used during the listed months)
       effects: per product key, multiply claim frequency (freq) and size (sev) while active
    */
    /* ---------- Climate change and the reinsurance cycle (iteration 9) ----------
       ASSUMED, illustrative only (not a forecast): each year floods become a little more
       likely and a little more severe. Competitors' prices do NOT include this, as in real
       markets that price from past claims, so it slowly squeezes flood-exposed products. */
    climate: { floodProbGrowthPerYear: 0.02, floodSevGrowthPerYear: 0.01, stressTestLevel: 50 },
    // ASSUMED: claim costs can run ahead of market prices (e.g. medical inflation), but once they are
    // more than 10% ahead, competitors reprice and market prices rise with claims from then on.
    marketRepricing: { maxClaimsGap: 0.1 },
    // ASSUMED (all three numbers): after a year with a flood, reinsurers raise prices 10%; in quiet years they ease back 6%; never more than 40% above normal.
    reinsuranceCycle: { hikeAfterFloodYear: 0.1, easePerQuietYear: 0.06, maxIndex: 1.4 },
    // DESIGN CHOICE: a career lasts 40 years (iteration 17; it was 20). At the end you get a score
    // and a newspaper front page, then you can keep playing. Rank thresholds are ASSUMED.
    career: { years: 40, gradePoints: { A: 100, B: 75, C: 50, D: 25, E: 0 }, pointsPerLevel: 10,
      ranks: [[6100, 'Legendary CEO'], [5000, 'Respected CEO'], [3500, 'Steady hand'], [0, 'Survivor']] },   // ASSUMED: the sensible autopilot usually ends 'Respected'

    // DESIGN CHOICE (not a real-world number): no shocks in the first 4 months, so a new player
    // learns the basics before the first flood. The game starts in January, mid-monsoon.
    eventGraceMonths: 4,

    events: [
      {
        id: 'flood', name: 'Monsoon flood', months: [10, 11, 0], inSeasonProb: 0.2, prob: 0.008, duration: 1, cooldownMonths: 6,
        cause: 'Flood damage', flood: true,
        headline: 'Flash floods hit Johor after days of heavy rain; low-lying areas under water',
        effects: { car: { freq: 2.2, sev: 1.4 }, moto: { freq: 1.6, sev: 1.2 }, fleet: { freq: 2.0, sev: 1.3 },
                   home: { freq: 6.0, sev: 1.4 }, eng: { freq: 2.0, sev: 1.3 }, marine: { freq: 1.5, sev: 1.2 },
                   plant: { freq: 3.0, sev: 1.3 }, crop: { freq: 4.0, sev: 1.2 }, stock: { freq: 2.5, sev: 1.2 }, boat: { freq: 2.0, sev: 1.2 },
                   iar: { freq: 2.0, sev: 1.3 }, ware: { freq: 2.5, sev: 1.3 }, git: { freq: 1.3, sev: 1.1 }, plantm: { freq: 1.5, sev: 1.2 } }
      },
      {
        // ASSUMED: a rare, long shock. Bad for medical and travel, but fewer cars on the road.
        id: 'pandemic', name: 'Pandemic', prob: 0.0025, minMonth: 36, duration: 8, cooldownMonths: 180, cause: 'Pandemic illness',
        headline: 'New virus spreads across the region; movement restrictions announced',
        effects: { health: { freq: 1.6, sev: 1.1 }, travel: { freq: 2.2, sev: 1.0 }, pa: { freq: 1.1, sev: 1.0 }, wc: { freq: 1.25, sev: 1.0 },
                   car: { freq: 0.75, sev: 1.0 }, moto: { freq: 0.9, sev: 1.0 }, fleet: { freq: 0.85, sev: 1.0 }, tpo: { freq: 0.75, sev: 1.0 } },
        newBiz: { travel: 0.25, '*': 0.85 }
      },
      {
        id: 'fraud', name: 'Motor fraud ring', prob: 0.018, duration: 3, cooldownMonths: 12, cause: 'Staged accident', fraudShare: 0.3,
        headline: 'Police probe syndicate staging road accidents for insurance payouts in Johor',
        effects: { car: { freq: 1.35, sev: 1.0 }, moto: { freq: 1.35, sev: 1.0 }, tpo: { freq: 1.5, sev: 1.0 } }
      },
      {
        id: 'repair', name: 'Repair cost spike', prob: 0.015, duration: 6, cause: null,
        headline: 'Spare parts shortage pushes up workshop repair bills across the state',
        effects: { car: { freq: 1.0, sev: 1.3 }, fleet: { freq: 1.0, sev: 1.3 }, moto: { freq: 1.0, sev: 1.2 } }
      },
      {
        id: 'dengue', name: 'Dengue outbreak', prob: 0.02, duration: 2, cause: 'Dengue treatment', needs: ['health', 'pa'],
        headline: 'Dengue cases surge in Johor; hospitals report busy wards',
        effects: { health: { freq: 1.5, sev: 1.0 }, pa: { freq: 1.2, sev: 1.0 } }
      },
      {
        id: 'port', name: 'Port storm and congestion', prob: 0.02, duration: 1, cause: 'Storm damage at port', needs: ['marine'],
        headline: 'Storm and congestion at the port leave cargo damaged and delayed',
        effects: { marine: { freq: 3.0, sev: 1.3 } }
      },
      {
        id: 'collapse', name: 'Construction site collapse', prob: 0.012, duration: 1, cause: 'Structural collapse', needs: ['eng', 'wc'],
        headline: 'Partial collapse at a construction site; investigators on scene',
        bigClaims: [ { product: 'eng', amount: 4000000 }, { product: 'wc', amount: 600000 } ],
        effects: { eng: { freq: 1.2, sev: 1.0 }, wc: { freq: 1.5, sev: 1.0 } }
      },
      {
        id: 'haze', name: 'Haze season', prob: 0.02, months: [5, 6, 7, 8], inSeasonProb: 0.06, duration: 2, cause: 'Respiratory illness', needs: ['health'],
        headline: 'Haze returns; air quality index in unhealthy range',
        effects: { health: { freq: 1.25, sev: 1.0 } }
      },
      // Agriculture shocks (iteration 14), all ASSUMED.
      // A dry spell hits every farm at once: the lesson of crop cover.
      {
        id: 'drought', name: 'Dry spell', prob: 0.004, months: [5, 6, 7, 8], inSeasonProb: 0.035, duration: 3, cooldownMonths: 24, cause: 'Crop failure', needs: ['crop', 'plant'],
        headline: 'Weeks without rain: farmers in Pontian and Tangkak report wilting crops',
        effects: { crop: { freq: 3.5, sev: 1.2 }, plant: { freq: 1.6, sev: 1.0 } }
      },
      // Disease spreads from farm to farm
      {
        id: 'outbreak', name: 'Farm disease outbreak', prob: 0.012, duration: 2, cooldownMonths: 18, cause: 'Disease loss', needs: ['stock'],
        headline: 'Disease outbreak on Johor poultry and fish farms; movement of stock restricted',
        effects: { stock: { freq: 4.0, sev: 1.1 } }
      },
      // East-coast storms keep the fishing fleet in harbour and wreck boats at their moorings
      {
        id: 'storm', name: 'East-coast storm', prob: 0.004, months: [10, 11, 0], inSeasonProb: 0.08, duration: 1, cooldownMonths: 4, cause: 'Boat wrecked in storm', needs: ['boat'],
        headline: 'Storm lashes the east coast; fishing boats damaged at Mersing and Endau',
        effects: { boat: { freq: 3.0, sev: 1.3 }, plant: { freq: 1.2, sev: 1.0 } }
      },
      // Industry shocks (iteration 15), all ASSUMED.
      // Many customers in one place: a fire spreads through a logistics park (accumulation).
      {
        id: 'hubfire', name: 'Logistics park fire', prob: 0.006, duration: 1, cooldownMonths: 24, cause: 'Warehouse fire', needs: ['ware'],
        headline: 'Fire spreads through warehouses at a logistics park near Senai',
        cluster: { product: 'ware', share: 0.04, min: 3, sevMult: 2.0, district: 'kulai' },
        effects: { ware: { freq: 1.0, sev: 1.0 } }
      },
      // Claims follow the economy, not the weather
      {
        id: 'recession', name: 'Recession', prob: 0.004, minMonth: 36, duration: 12, cooldownMonths: 84, cause: 'Buyer went bust', needs: ['credit', 'git', 'ware'],
        headline: 'Exports slump and factories cut shifts; economists say Johor has entered a recession',
        effects: { credit: { freq: 3.0, sev: 1.2 }, git: { freq: 1.1, sev: 1.0 }, ware: { freq: 1.1, sev: 1.0 }, bi: { freq: 1.2, sev: 1.0 } },
        newBiz: { '*': 0.9 }
      },
      // Liability and financial shocks (iteration 16), ASSUMED.
      {
        id: 'ransomware', name: 'Ransomware wave', prob: 0.006, minMonth: 24, duration: 3, cooldownMonths: 36, cause: 'Ransomware attack', needs: ['cyber'],
        headline: 'A ransomware gang locks the computers of hundreds of Malaysian businesses',
        effects: { cyber: { freq: 4.0, sev: 1.3 } }
      },
      {
        id: 'lawsuit', name: 'Landmark court ruling', prob: 0.003, minMonth: 48, duration: 1, cooldownMonths: 120, cause: 'Court ruling', needs: ['pl', 'prodl', 'pi'],
        headline: 'Court awards record damages; lawyers expect bigger injury claims from now on',
        claimsJump: { pl: 0.1, prodl: 0.1, pi: 0.1 },
        effects: {}
      },
      // Investments (iteration 19), ASSUMED: a rare share-market crash. It hits the money you invest,
      // not claims (Balanced and Bold lose the share given in investments.styles[].crash).
      {
        id: 'crash', name: 'Market crash', prob: 0.0035, minMonth: 24, duration: 3, cooldownMonths: 96, cause: 'Market crash',
        headline: 'Share prices plunge across Asia; Bursa Malaysia has its worst week in years',
        effects: {}
      }
    ],

    /* Flavour headlines with no effect, shown in the news ticker */
    /* ---------- Dilemmas: decision cards (iteration 7) ----------
       Every cost and effect below is ASSUMED (game design, not market data).
       cost: fixed RM + share of last month's premium (so it scales with company size).
       mods: temporary multipliers. k = newBiz | retention | capacity | sev (claim size) | commission.
       p = product key, '*' = all products, 'motor' = car, motorcycle, third-party car. months 0 = permanent. */
    dilemmaSettings: { monthlyChance: 0.42, reliefChance: 0.6, hibahChance: 0.5, minGapMonths: 2, firstMonth: 1, cooldownMonths: 18,
      earlyMonths: 30, earlyChance: 0.6,   // ASSUMED the first years bring more cards, while there is less else to do
      storyShare: 0.6 },                   // ASSUMED when a person's story card and another card could both come, the person wins this often
    // The people you keep meeting (iteration 36). All invented. "look" is how the face is drawn.
    // Trust that matters (iteration 39): from `loyalFrom` hearts a person quietly helps you, at `hurtFrom` or below they do the
    // opposite. Always on while it lasts. ASSUMED and small: together a few percent, so kindness pays but never replaces good prices.
    peopleSettings: { maxTrust: 5, loyalFrom: 3, hurtFrom: -2,
      gives: {
        aishah: { loyal: [{ k: 'capacity', p: '*', v: 1.06 }, 'Her team handles 6% more claims'], hurt: [{ k: 'capacity', p: '*', v: 0.95 }, 'Her team handles 5% fewer claims'] },
        tan: { loyal: [{ k: 'sev', p: 'car', v: 0.985 }, 'He sends you his careful drivers: car claims cost 1.5% less'], hurt: [{ k: 'sev', p: 'car', v: 1.015 }, 'He sends his careful drivers elsewhere: car claims cost 1.5% more'], until: 'tan_retire' },
        mei: { loyal: [{ k: 'newBiz', p: '*', v: 1.04 }, 'She brings 4% more new customers'], hurt: [{ k: 'newBiz', p: '*', v: 0.96 }, 'She brings 4% fewer new customers'] },
        rokiah: { loyal: [{ k: 'newBiz', p: '*', v: 1.03 }, 'She recommends you to everyone in the queue: 3% more new customers'], hurt: [{ k: 'newBiz', p: '*', v: 0.97 }, 'She warns the queue about you: 3% fewer new customers'] },
        ravi: { loyal: [{ k: 'sev', p: 'motor', v: 0.985 }, 'His friends drive more carefully: motor claims cost 1.5% less'], hurt: [{ k: 'sev', p: 'motor', v: 1.015 }, 'His friends pad their repair bills: motor claims cost 1.5% more'] },
        siti: { loyal: [{ k: 'retention', p: '*', v: 1.004 }, 'The teachers\' room stays with you: 0.4% more customers renew'], hurt: [{ k: 'retention', p: '*', v: 0.996 }, 'The teachers\' room looks around: 0.4% fewer customers renew'] },
        helena: { loyal: [{ k: 'retention', p: '*', v: 1.004 }, 'Her agents leave your customers in peace: 0.4% more of them renew'], hurt: [{ k: 'retention', p: '*', v: 0.996 }, 'Her agents call your customers twice a week: 0.4% fewer renew'] }
      } },
    people: [
      { id: 'aishah', name: 'Aishah', role: 'Claims manager', about: 'Runs your claims desk. Fair, quick, and never without a cup of teh tarik.', look: { skin: 1, tudung: '#7a4fb0', shirt: '#1f6fb5', bg: '#9be1ff' } },
      { id: 'tan', name: 'Uncle Tan', role: 'Agent', about: 'Thirty years of selling insurance from a table in a coffee shop.', look: { skin: 0, hair: '#c9ced4', shirt: '#e2231a', bg: '#ffe14d', glasses: true } },
      { id: 'mei', name: 'Mei Ling', role: 'Agent, Uncle Tan\'s daughter', about: 'Took over her father\'s coffee shop table. Three telephones, no patience for paper.', look: { skin: 0, hair: '#111111', long: true, shirt: '#d6417b', bg: '#ffd0e6' } },
      { id: 'rokiah', name: 'Makcik Rokiah', role: 'Customer, nasi lemak seller', about: 'Up at four every morning. Her sambal is famous in Larkin.', look: { skin: 2, tudung: '#d6417b', shirt: '#2e9b6a', bg: '#a7f0c7' } },
      { id: 'ravi', name: 'Ravi', role: 'Customer, young driver', about: 'Nineteen, a new licence, an old car and very big plans.', look: { skin: 3, hair: '#111111', shirt: '#d9822b', bg: '#ffb3a7' } },
      { id: 'helena', rival: true, name: 'Madam Helena', role: 'Boss of Seri Mahkota General', about: 'Runs the biggest insurer in Johor. Always early, always elegant, always ahead of you. For now.', look: { skin: 0, hair: '#5a2036', long: true, shirt: '#2b1b4d', bg: '#e9d5ff', glasses: true } },
      { id: 'siti', name: 'Teacher Siti', role: 'Customer, careful driver', about: 'Teaches ten-year-olds. Has never made a claim, and asks good questions.', look: { skin: 1, tudung: '#00796b', shirt: '#f2c200', bg: '#d9c8ff', glasses: true } }
    ],
    dilemmas: [
      // ---- iteration 36: people who come back. "who" brings the card, "after" is the card before it, "wait" the months in between,
      //      "textBy" the words after each earlier choice, "trust" what the person thinks of it, "pic" the picture. All numbers ASSUMED.
      { id: 'aishah_lane', who: 'aishah', pic: 'office', title: 'Aishah wants a fast lane',
        text: 'Aishah runs your claims desk. "A cracked windscreen waits in the same queue as a burnt house," she says. "Let me pay small claims quickly, with only a short check."',
        def: 0, choices: [
          { label: 'Open the fast lane', hint: 'The team handles 15% more for 6 months, but claims cost 1% more: a short check misses things.', trust: 1, sat: 1, mods: [{ k: 'capacity', p: '*', v: 1.15, months: 6 }, { k: 'sev', p: '*', v: 1.01, months: 6 }], result: 'Small claims are paid within days. Aishah hums at her desk.' },
          { label: 'Check every claim the same way', hint: 'Nothing changes.', result: 'Aishah nods. "Then the windscreens will wait."' } ] },
      { id: 'aishah_course', who: 'aishah', after: 'aishah_lane', wait: 6, pic: 'office', title: 'A course for Aishah\'s team',
        text: 'Aishah has found a course on spotting false claims. It would keep two of her people away for a week.',
        textBy: ['"The fast lane works," says Aishah, "but we miss a few false claims. There is a course on spotting them. Can I send two people?"', '"We check everything, but do we check well?" asks Aishah. "There is a course on spotting false claims. Can I send two people?"'],
        def: 0, choices: [
          { label: 'Pay for the course', hint: 'Claims cost 1% less for a year.', cost: { fixed: 8000, prem: 0.004 }, trust: 1, mods: [{ k: 'sev', p: '*', v: 0.99, months: 12 }], result: 'They come back with a thick folder and sharp eyes.' },
          { label: 'Not this year', hint: 'No cost.', trust: -1, result: 'Aishah puts the leaflet in a drawer.' } ] },
      { id: 'aishah_offer', who: 'aishah', after: 'aishah_course', wait: 9, pic: 'office', title: 'A rival wants Aishah',
        text: 'A rival insurer has offered Aishah more pay.',
        textBy: ['A rival insurer has offered Aishah more pay. "I like it here," she says. "You let my people learn. But my son starts school next year."', 'A rival insurer has offered Aishah more pay. "They also pay for courses," she adds, looking at her drawer.'],
        def: 0, choices: [
          { label: 'Match the offer', hint: 'She stays, and so does her team.', cost: { fixed: 15000, prem: 0.01 }, trust: 2, result: 'She tears up the letter in front of you.' },
          { label: 'Ask her to stay without a raise', hint: 'The more she trusts you, the better the chance she stays happy. If not, the team works 12% slower for 4 months.', chance: 0.5, chanceTrust: -0.15, trust: -1, failTrust: 1, mods: [{ k: 'capacity', p: '*', v: 0.88, months: 4 }], result: 'She stays, but the spark is gone for a while.', failResult: 'She laughs. "Fine. But I get the desk by the window."' } ] },

      { id: 'tan_sign', who: 'tan', pic: 'calm', title: 'Uncle Tan offers to sell for you',
        text: 'Uncle Tan has sold insurance from a coffee shop table for thirty years. Everyone in the street knows him. He would like to sell your policies, and asks for a proper signboard.',
        def: 0, choices: [
          { label: 'Buy him the signboard', hint: '12% more new car customers for 6 months.', cost: { fixed: 6000 }, trust: 1, mods: [{ k: 'newBiz', p: 'car', v: 1.12, months: 6 }], result: 'The sign hangs above the kopi machine. Business comes in with every breakfast.' },
          { label: 'He can sell without one', hint: '4% more new car customers for 6 months.', mods: [{ k: 'newBiz', p: 'car', v: 1.04, months: 6 }], result: 'He writes your name on a piece of cardboard.' } ] },
      { id: 'tan_late', who: 'tan', after: 'tan_sign', wait: 5, pic: 'crash', title: 'Uncle Tan asks a favour',
        text: 'One of Uncle Tan\'s customers forgot to renew. The policy ended on Friday, and the car crashed on Sunday. "Two days only," Tan pleads. "Please pay."',
        def: 0, choices: [
          { label: 'Say no, kindly', hint: 'A policy that has ended cannot pay, or nobody would renew on time.', trust: -1, cp: 2, result: 'Tan is quiet for a week. Then he starts phoning every customer before their renewal date.' },
          { label: 'Pay it as a gift', hint: 'Kind, but others will ask for the same: car claims cost 1% more for 6 months.', cost: { fixed: 9000 }, trust: 2, sat: 1, mods: [{ k: 'sev', p: 'car', v: 1.01, months: 6 }], result: 'The customer cries on the phone. By Tuesday, two more people "forgot" to renew.' } ] },
      { id: 'tan_rush', who: 'tan', after: 'tan_late', wait: 7, pic: 'calm', title: 'Uncle Tan\'s best month ever',
        text: 'Uncle Tan brings in a pile of new customers.',
        textBy: ['Uncle Tan is back to his best and brings a pile of new customers. Aishah looks through the forms. "Many of them left the accident question empty," she says.', '"See, a good heart brings business," says Uncle Tan, and drops a pile of new forms on your desk. Aishah frowns: many left the accident question empty.'],
        def: 0, choices: [
          { label: 'Ask the missing question first', hint: 'Some walk away, but car claims cost 2% less for 6 months.', trust: -1, mods: [{ k: 'newBiz', p: 'car', v: 0.96, months: 3 }, { k: 'sev', p: 'car', v: 0.98, months: 6 }], result: 'A few customers suddenly remember three accidents.' },
          { label: 'Take them all', hint: '20% more new car customers for 4 months, but car claims cost 3% more for 6.', trust: 1, mods: [{ k: 'newBiz', p: 'car', v: 1.2, months: 4 }, { k: 'sev', p: 'car', v: 1.03, months: 6 }], result: 'Tan buys the whole office kopi. The claims come later.' } ] },
      { id: 'tan_retire', who: 'tan', after: 'tan_rush', wait: 14, pic: 'calm', title: 'Uncle Tan is retiring',
        text: 'After all these years, Uncle Tan is giving his coffee shop table to his daughter Mei Ling. She already has ideas about video calls.',
        def: 0, choices: [
          { label: 'Give him a farewell dinner', hint: 'His customers notice who came: more of them renew for a year.', cost: { fixed: 12000 }, trust: 2, sat: 2, mods: [{ k: 'retention', p: 'car', v: 1.005, months: 12 }], result: 'Two hundred customers come. Uncle Tan sings, badly, and nobody wants to go home.' },
          { label: 'Send a card', hint: 'No cost.', result: 'He pins it next to the signboard. Mei Ling takes over on Monday.' } ] },

      // ---- iteration 38: a rival with a face. "knows" needs you to have met that person, "trustOf" makes a chance lean on another
      //      person's trust, "fromMonth" is the earliest month, "beat" waits until you have passed that insurer in the league table.
      { id: 'helena_hello', who: 'helena', fromMonth: 6, pic: 'office', title: 'A visitor from the big tower',
        text: 'A black car stops outside. Madam Helena runs Seri Mahkota, the biggest insurer in Johor. She puts a box of oranges on your desk. "Small insurers are so sweet," she says. "They last about three years. Shall we see who keeps more of each RM 100 this year?"',
        def: 0, choices: [
          { label: 'Shake hands on the race', hint: 'The newspapers love it: 4% more new customers for 4 months.', mods: [{ k: 'newBiz', p: '*', v: 1.04, months: 4 }], result: 'Every December, the lower combined ratio wins. She is already smiling for the photo.' },
          { label: 'Offer her tea and ask how she started', hint: 'She will race you anyway, but she likes a good question.', trust: 1, result: 'She started with one desk and a borrowed typewriter. "Do not tell anyone," she says. The race is on.' } ] },
      { id: 'helena_billboard', who: 'helena', after: 'helena_hello', wait: 8, pic: 'office', title: 'A billboard across the street',
        text: 'A huge billboard goes up opposite your office: "SERI MAHKOTA. Cheaper than the little shop across the road." There is an arrow. It points at you.',
        def: 2, choices: [
          { label: 'Match her prices for a while', hint: 'Vouchers for new car customers: 10% more of them for 4 months.', cost: { fixed: 8000, prem: 0.02 }, mods: [{ k: 'newBiz', p: 'car', v: 1.10, months: 4 }], result: 'The queue is long. The money box is a little lighter.' },
          { label: 'Put up your own: "We pay claims in days"', hint: 'About 6 chances in 10 that people talk about it.', cost: { fixed: 12000 }, chance: 0.6, trust: 1, mods: [{ k: 'newBiz', p: '*', v: 1.06, months: 6 }], result: 'People photograph the two billboards together. Yours gets the likes.', failResult: 'It rains, the glue gives up, and your billboard folds in half.' },
          { label: 'Do nothing', hint: '5% fewer new car customers for 3 months.', mods: [{ k: 'newBiz', p: 'car', v: 0.95, months: 3 }], result: 'After three months, the arrow points at a bubble tea shop.' } ] },
      { id: 'helena_tan', who: 'helena', knows: 'tan', until: 'tan_retire', after: 'helena_hello', wait: 4, pic: 'calm', title: 'Madam Helena has coffee with Uncle Tan',
        text: 'Madam Helena sits at Uncle Tan\'s table and offers him a car, a title and a bigger commission. He says he will think about it, and phones you.',
        def: 0, choices: [
          { label: 'Offer him a little more', hint: 'He stays. Commission is 2% higher for a year.', mods: [{ k: 'commission', p: '*', v: 1.02, months: 12 }], result: '"Good, good," says Uncle Tan. "Her coffee order was wrong anyway."' },
          { label: 'Tell him you trust him to choose', hint: 'The more he trusts you, the better the chance. If he goes, 8% fewer new car customers for 6 months.', chance: 0.55, chanceTrust: 0.1, trustOf: 'tan', trust: 1, mods: [{ k: 'newBiz', p: 'car', v: 1.03, months: 6 }], failMods: [{ k: 'newBiz', p: 'car', v: 0.92, months: 6 }], result: 'He sends her home with a packet of kopi. "Thirty years," he says. "I do not sell my table."', failResult: 'For half a year his table carries her name card. Then he comes back, a little ashamed.' } ] },
      { id: 'helena_flood', who: 'helena', after: 'helena_billboard', wait: 10, pic: 'office', title: 'Madam Helena needs help',
        text: 'Madam Helena\'s computers are down after a storm, and three hundred of her customers wait for an answer. She stands in your office with wet shoes. "I do not like asking," she says.',
        def: 0, choices: [
          { label: 'Lend her part of your claims team', hint: 'Your own team works 10% slower for 2 months. Johor notices.', trust: 2, sat: 1, mods: [{ k: 'capacity', p: '*', v: 0.90, months: 2 }], result: 'For two weeks, two company badges sit at one table. Nobody mentions the billboard.' },
          { label: 'Help, and tell the newspapers', hint: 'About an even chance that it sounds kind and not like bragging.', chance: 0.5, trust: -1, failTrust: -2, mods: [{ k: 'newBiz', p: '*', v: 1.06, months: 5 }, { k: 'capacity', p: '*', v: 0.92, months: 2 }], result: '"Little insurer saves big insurer." She frames the page. She will not say why.', failResult: 'The headline asks why you phoned a newspaper before you phoned the customers.' },
          { label: 'Wish her good luck', hint: 'Nothing changes.', trust: -2, result: 'She nods, and remembers it.' } ] },
      { id: 'helena_deal', who: 'helena', after: 'helena_flood', wait: 14, pic: 'calm', title: 'A quiet dinner with Madam Helena',
        text: 'Between the soup and the fish, Madam Helena says: "If we both stopped cutting prices, we would both earn more. No paper. Only a handshake."',
        def: 1, choices: [
          { label: 'Shake hands', hint: 'Agreeing on prices is against the law. About 6 chances in 10 that someone finds out.', chance: 0.6, sat: -4, trust: -1, mods: [{ k: 'newBiz', p: '*', v: 0.94, months: 6 }], result: 'The waiter\'s sister works for the competition office. Your photo is in the paper, and not for the race.', failResult: 'Nobody finds out. She cuts her prices on Monday anyway.' },
          { label: 'Say no: customers must be able to compare', hint: 'Competing on price and service is what keeps insurers honest.', trust: 2, cp: 3, result: '"Good," she says, and it is hard to tell whether that was a test.' } ] },
      { id: 'helena_offer', who: 'helena', after: 'helena_deal', wait: 16, minLevel: 60, pic: 'office', title: 'Madam Helena wants to buy you',
        text: 'A cream envelope. Seri Mahkota offers to buy your whole company: the desks, the customers and the plant by the door. "You would run a floor of my tower," she says.',
        def: 0, choices: [
          { label: 'Return the envelope unopened', hint: 'Your team hears about it, and works 6% faster for 6 months.', trust: 1, mods: [{ k: 'capacity', p: '*', v: 1.06, months: 6 }], result: 'She laughs until her glasses fog up. "I would have said the same."' },
          { label: 'Ask for ten times the price', hint: 'She enjoys the joke, and so do the newspapers: 4% more new customers for 6 months.', cost: { fixed: 5000 }, mods: [{ k: 'newBiz', p: '*', v: 1.04, months: 6 }], result: 'Her lawyers need four days to work out that it was a joke.' } ] },
      { id: 'helena_oranges', who: 'helena', after: 'helena_hello', wait: 1, beat: 'seri', pic: 'office', title: 'A box of oranges',
        text: 'You are bigger than Seri Mahkota now. A black car stops outside. Madam Helena puts a box of oranges on your desk, the same kind as the first time. "Big insurers are so sweet," she says. "They get slow after about three years."',
        def: 0, choices: [
          { label: 'Keep the race going', hint: 'The whole town likes this story: 5% more new customers for a year.', trust: 1, mods: [{ k: 'newBiz', p: '*', v: 1.05, months: 12 }], result: 'You shake hands again. This time you smile for the photo first.' },
          { label: 'Ask her for one piece of advice', hint: 'Forty years of experience: claims cost 1% less for a year.', trust: 2, mods: [{ k: 'sev', p: '*', v: 0.99, months: 12 }], result: '"Read every big claim yourself," she says. "The numbers are people." Then she takes one orange back.' } ] },

      { id: 'rokiah_car', who: 'rokiah', pic: 'crash', title: 'Makcik Rokiah cannot sell nasi lemak',
        text: 'Makcik Rokiah sells nasi lemak from the back of her old car. Yesterday someone drove into it. You will pay for the repair, but it takes three weeks, and without a car she earns nothing.',
        def: 0, choices: [
          { label: 'Lend her a car meanwhile', hint: 'Not in her policy, but it costs little.', cost: { fixed: 3000 }, trust: 2, sat: 1, result: 'The next morning, twenty packets of nasi lemak stand on the office counter.' },
          { label: 'Pay for the repair, nothing more', hint: 'Exactly what her policy promises.', result: 'You pay on time. She borrows her nephew\'s motorcycle and sells half as much.' } ] },
      { id: 'rokiah_video', who: 'rokiah', after: 'rokiah_car', wait: 5, pic: 'calm', title: 'Makcik Rokiah is on video',
        text: 'A food channel is filming at her stall.',
        textBy: ['A food channel is filming at Makcik Rokiah\'s stall. "These people lent me a car!" she tells everyone. She asks whether you want your name on her new umbrella.', 'A food channel is filming at Makcik Rokiah\'s stall. Her old umbrella is full of holes. She asks whether you would pay for a new one, with your name on it.'],
        def: 0, choices: [
          { label: 'Buy the umbrella', hint: '7% more new customers for 6 months.', cost: { fixed: 5000 }, trust: 1, mods: [{ k: 'newBiz', p: '*', v: 1.07, months: 6 }], result: 'Half of Johor has now seen your name next to a fried egg.' },
          { label: 'No, thank you', hint: 'Nothing changes.', result: 'The video is a success. The umbrella leaks.' } ] },
      { id: 'rokiah_shop', who: 'rokiah', after: 'rokiah_video', wait: 9, pic: 'fire', title: 'Makcik Rokiah opens a real shop',
        text: 'Makcik Rokiah has rented a shophouse and will cook for eighty people a day. Aishah looks at the photos and points at the gas pipes.',
        def: 0, choices: [
          { label: 'Send someone to check the kitchen', hint: 'Stopping a fire is cheaper than paying for one.', cost: { fixed: 4000 }, trust: 2, sat: 1, cp: 3, result: 'One gas hose was cracked. It is replaced before the first pot of rice.' },
          { label: 'Wish her luck', hint: 'No cost, but about one chance in three of a fire that makes the news.', chance: 0.33, trust: -1, sat: -2, result: 'A small fire in the second week. Nobody is hurt, but everyone asks why nobody checked.', failResult: 'The shop opens, and the queue goes around the corner.' } ] },

      { id: 'ravi_price', who: 'ravi', pic: 'office', title: 'Ravi is nineteen and wants a better price',
        text: 'Ravi just got his licence and bought an old car. Young drivers crash more often, so his price is high. "But I am careful!" he says. Can he have a discount?',
        def: 1, choices: [
          { label: 'Offer a box that watches his driving', hint: 'Careful drivers pay less. Car claims cost 1% less for a year.', cost: { fixed: 7000 }, trust: 1, mods: [{ k: 'sev', p: 'car', v: 0.99, months: 12 }], result: 'The box goes under the seat. His mother likes it more than he does.' },
          { label: 'Explain the price and keep it', hint: 'Nothing changes.', result: '"So I pay for the other nineteen-year-olds?" Yes, a little. That is how sharing risk works.' },
          { label: 'Give him the discount', hint: 'His friends hear about it: 5% more new car customers, but car claims cost 2% more for 6 months.', trust: 2, mods: [{ k: 'newBiz', p: 'car', v: 1.05, months: 6 }, { k: 'sev', p: 'car', v: 1.02, months: 6 }], result: 'By Friday, eleven of his friends have asked for the same price.' } ] },
      { id: 'ravi_crash', who: 'ravi', after: 'ravi_price', wait: 6, pic: 'crash', title: 'Ravi had a crash',
        text: 'Ravi and another driver both say they had a green light.',
        textBy: ['Ravi and another driver both say they had a green light. The box says Ravi was not driving fast, but it cannot see colours.', 'Ravi and another driver both say they had a green light. There are no witnesses.', 'Ravi, with his discount, and another driver both say they had a green light. There are no witnesses.'],
        def: 0, choices: [
          { label: 'Look for a camera film', hint: 'Costs a little. It could prove either of them right.', cost: { fixed: 2000 }, chance: 0.6, trust: 2, failTrust: -1, sat: 1, result: 'A petrol station camera shows it: Ravi had green. The other driver\'s insurer pays.', failResult: 'The film shows Ravi looking at his phone. You pay the other driver. He is very quiet.' },
          { label: 'Split the blame half and half', hint: 'Quick and cheap, but nobody is happy.', trust: -1, sat: -1, result: 'Both drivers lose their no-claim discount. Both are sure they were right.' } ] },
      { id: 'ravi_vans', who: 'ravi', after: 'ravi_crash', wait: 9, pic: 'office', title: 'Ravi starts a delivery business',
        text: 'Ravi now runs {n} delivery cars and wants to insure all of them with you, at {disc}% below your price. "One day it will be a hundred," he says.',
        def: 0, choices: [
          { label: 'Sign him up', hint: '{n} more cars at a slightly lower price.', trust: 1, add: { p: 'car', si: 1, share: 0.004, min: 12, price: 0.95 }, result: 'He signs with your company pen, and keeps it.' },
          { label: 'Ask him to come back later', hint: 'Delivery cars are on the road all day. Nothing changes.', trust: -1, result: 'He signs with a rival the same afternoon.' } ] },

      { id: 'siti_why', who: 'siti', pic: 'calm', title: 'A letter from Teacher Siti',
        text: '"I pay every month and nothing ever happens," writes Teacher Siti. "What exactly am I buying?" Many careful customers think the same.',
        def: 0, choices: [
          { label: 'Reward customers who never claim', hint: 'A small thank-you discount: more car customers stay for a year.', cost: { fixed: 8000, prem: 0.01 }, trust: 1, mods: [{ k: 'retention', p: 'car', v: 1.01, months: 12 }], result: 'She shows the letter in the teachers\' room.' },
          { label: 'Write back and explain', hint: 'No cost.', trust: 1, cp: 1, result: '"An umbrella is not wasted on a dry day." She uses your sentence in class.' } ] },
      { id: 'siti_class', who: 'siti', after: 'siti_why', wait: 6, pic: 'class', title: 'Thirty children at the door',
        text: 'Teacher Siti asks whether her class may visit. They want to know what an insurer does all day.',
        def: 0, choices: [
          { label: 'Open the doors', hint: 'Juice, stickers and a lost morning.', cost: { fixed: 2000 }, trust: 1, sat: 1, cp: 3, result: '"So everyone puts in a little, and the unlucky one gets a lot?" asks a girl in the front row. You could not say it better.' },
          { label: 'Too busy this month', hint: 'No cost.', trust: -1, result: 'They visit the fire station instead.' } ] },
      { id: 'siti_flood', who: 'siti', after: 'siti_class', wait: 8, pic: 'flood', title: 'Teacher Siti\'s wet living room',
        text: 'A drain overflowed and ruined Teacher Siti\'s furniture. She has car insurance with you and thought it covered "everything". It does not cover her house.',
        def: 0, choices: [
          { label: 'Send every customer a one-page guide', hint: 'What is covered and what is not, in plain words.', cost: { fixed: 6000, prem: 0.005 }, trust: 1, sat: 2, result: 'She checks the spelling and finds nothing. High praise.' },
          { label: 'Point to page 14 of her policy', hint: 'You are right, and it costs nothing.', trust: -2, sat: -1, result: '"Nobody reads page 14," she says. She has a point.' } ] },

      // ---- iteration 39: the later years. Mei Ling takes over her father's table, and old friends grow up. All numbers ASSUMED.
      { id: 'mei_app', who: 'mei', after: 'tan_retire', wait: 4, pic: 'calm', title: 'Mei Ling wants to sell by phone',
        text: 'Mei Ling puts three telephones on her father\'s old table. "People buy shoes at midnight," she says. "Why not insurance?" She needs a proper app.',
        def: 0, choices: [
          { label: 'Pay for the app', hint: '6% more new customers for a year.', cost: { fixed: 40000, prem: 0.01 }, trust: 2, mods: [{ k: 'newBiz', p: '*', v: 1.06, months: 12 }], result: 'The first policy is sold at 2:14 in the morning, to a baker.' },
          { label: 'Keep it personal: the table is enough', hint: 'More car customers stay for a year.', mods: [{ k: 'retention', p: 'car', v: 1.004, months: 12 }], result: 'She sighs, orders another kopi, and still answers messages at midnight.' } ] },
      { id: 'mei_star', who: 'mei', after: 'mei_app', wait: 9, pic: 'office', title: 'A video star wants to sell your cover',
        text: 'Mei Ling knows someone with four hundred thousand followers. "He will praise any product," she says. "He never reads what he sells."',
        def: 0, choices: [
          { label: 'Yes, if he explains what is not covered', hint: '4% more new customers for 8 months, and no surprises later.', cost: { fixed: 25000, prem: 0.004 }, trust: 1, cp: 2, mods: [{ k: 'newBiz', p: '*', v: 1.04, months: 8 }], result: '"This part you do NOT get," he shouts at the camera. It becomes his most watched video.' },
          { label: 'Let him say what he likes', hint: '9% more new customers for 5 months. About 4 chances in 10 that people feel tricked.', cost: { fixed: 25000, prem: 0.004 }, chance: 0.6, failTrust: -1, mods: [{ k: 'newBiz', p: '*', v: 1.09, months: 5 }], failMods: [{ k: 'newBiz', p: '*', v: 0.94, months: 6 }], result: 'The phones do not stop ringing.', failResult: 'He promised that "everything is covered". It is not. The comments are not kind.' },
          { label: 'No stars', hint: 'Nothing changes.', trust: -1, result: 'He dances for another insurer.' } ] },
      { id: 'mei_dad', who: 'mei', after: 'mei_star', wait: 12, pic: 'calm', title: 'Uncle Tan is bored',
        text: 'Uncle Tan has grown forty orchids and does not know what to do next. "Can he come back two mornings a week?" asks Mei Ling. "He is driving my mother crazy."',
        def: 0, choices: [
          { label: 'Give him his old chair', hint: 'New agents listen to him: car claims cost 1% less for a year.', cost: { fixed: 15000 }, trust: 2, sat: 1, mods: [{ k: 'sev', p: 'car', v: 0.99, months: 12 }], result: 'He teaches the young agents one rule: "First ask. Then listen. Then sell."' },
          { label: 'Suggest more orchids', hint: 'No cost.', trust: -1, result: 'He now has ninety orchids. Every branch office gets one.' } ] },
      { id: 'mei_agency', who: 'mei', after: 'mei_dad', wait: 16, minLevel: 84, pic: 'office', title: 'Mei Ling runs forty agents now',
        text: 'The coffee shop table has become an agency with forty people. Mei Ling could sell only your policies, or everybody\'s. "Customers like to compare," she says. "But I like you."',
        def: 1, choices: [
          { label: 'Ask her to sell only yours', hint: '7% more new customers for 18 months, but commission is 3% higher.', trust: -1, mods: [{ k: 'newBiz', p: '*', v: 1.07, months: 18 }, { k: 'commission', p: '*', v: 1.03, months: 18 }], result: 'The sign on the door has one name on it: yours.' },
          { label: 'Let her offer everyone, and earn your place', hint: 'Customers who compare and still choose you stay longer.', trust: 2, mods: [{ k: 'retention', p: '*', v: 1.004, months: 18 }], result: '"Most of them pick you anyway," she reports. "I show them all five prices first."' } ] },

      { id: 'rokiah_branches', who: 'rokiah', after: 'rokiah_shop', wait: 18, minLevel: 50, pic: 'fire', title: 'Makcik Rokiah has five shops',
        text: 'Five shops, sixty staff, one big kitchen that cooks the sambal for all of them. "If that kitchen burns," asks Makcik Rokiah, "who pays while my shops are empty?"',
        def: 0, choices: [
          { label: 'Tell her: build a second kitchen first', hint: 'Insurance pays for a loss. It does not cook. Johor\'s business owners like honest advice.', trust: 2, cp: 3, mods: [{ k: 'newBiz', p: '*', v: 1.03, months: 8 }], result: 'The second kitchen opens in Kulai. The sambal is even better there, but do not tell her.' },
          { label: 'Sell her cover for the lost income', hint: 'She is covered. If something happens, it will be a big claim.', chance: 0.75, trust: 1, failTrust: 2, sat: 1, mods: [{ k: 'newBiz', p: '*', v: 1.03, months: 8 }], failMods: [{ k: 'sev', p: '*', v: 1.02, months: 3 }], result: 'Two calm years. She sleeps well, and sends lunch.', failResult: 'The kitchen floods in the first month. You pay her staff for six weeks. All of Johor hears that you did.' } ] },
      { id: 'rokiah_book', who: 'rokiah', after: 'rokiah_branches', wait: 24, minLevel: 100, pic: 'class', title: 'Makcik Rokiah writes a cookbook',
        text: 'Chapter one is called "The day someone hit my car". She wants to thank you by name, and asks you to write one page about risk. Between the rendang and the satay.',
        def: 0, choices: [
          { label: 'Write the page yourself', hint: 'It takes you three evenings. 4% more new customers for 10 months.', trust: 1, sat: 1, mods: [{ k: 'newBiz', p: '*', v: 1.04, months: 10 }], result: '"A little chilli in every pot, not all of it in one." People quote it at weddings.' },
          { label: 'Let the marketing team do it', hint: 'Quick and correct.', cost: { fixed: 8000 }, mods: [{ k: 'newBiz', p: '*', v: 1.02, months: 10 }], result: 'It is a very correct page. Everyone turns straight to the satay.' } ] },

      { id: 'ravi_fleet', who: 'ravi', after: 'ravi_vans', wait: 16, minLevel: 40, pic: 'crash', title: 'Ravi\'s thirty vans',
        text: 'Ravi owns thirty vans now.',
        textBy: ['Ravi owns thirty vans now, all insured with you. Four drivers cause most of the crashes. "They remind me of me," he says.', 'Ravi owns thirty vans now. His other insurer has doubled the price: four drivers cause most of the crashes. He is back in your office, with cake.'],
        def: 0, choices: [
          { label: 'Send the four to a driving school', hint: 'Motor claims cost 1.5% less for a year.', cost: { fixed: 12000, prem: 0.003 }, trust: 2, mods: [{ k: 'sev', p: 'motor', v: 0.985, months: 12 }], result: 'Three of them become careful. The fourth becomes a teacher at the driving school.' },
          { label: 'Charge for the crashes', hint: 'Fair, and it costs you nothing. A better record will bring the price down.', trust: -1, cp: 2, result: 'He pins the price of every crash on the kitchen wall. The wall works.' } ] },
      { id: 'ravi_tired', who: 'ravi', after: 'ravi_fleet', wait: 18, minLevel: 80, pic: 'crash', title: 'Fourteen hours behind the wheel',
        text: 'It is the week before the holidays and everybody wants a parcel. Ravi\'s drivers work fourteen hours a day. "Only until Friday," he says. His cover does not allow it.',
        def: 0, choices: [
          { label: 'Say no: tired drivers kill people', hint: 'Ravi loses money this week. Motor claims cost 1% less for 6 months.', trust: -1, sat: 1, cp: 2, mods: [{ k: 'sev', p: 'motor', v: 0.99, months: 6 }], result: 'He is angry until Thursday. On Thursday, a tired driver of another company falls asleep on the highway.' },
          { label: 'Look away until Friday', hint: 'About 4 chances in 10 of a crash that everyone hears about.', chance: 0.6, trust: 1, failTrust: -2, result: 'Every parcel arrives. You sleep badly all week.', failResult: 'Two vans, one lorry, one very long night. Ravi never asks for this again.', failMods: [{ k: 'sev', p: 'motor', v: 1.02, months: 8 }, { k: 'newBiz', p: '*', v: 0.97, months: 6 }] } ] },
      { id: 'ravi_talk', who: 'ravi', after: 'ravi_tired', wait: 24, minLevel: 120, pic: 'class', title: 'Ravi talks to nineteen-year-olds',
        text: 'Ravi has a hundred vans, two children and grey hair. He wants to talk to new drivers in every school in Johor, and asks whether you will pay for the petrol.',
        def: 0, choices: [
          { label: 'Pay, and go along once', hint: 'Motor claims cost 1.5% less for 18 months.', cost: { fixed: 30000, prem: 0.003 }, trust: 2, sat: 1, mods: [{ k: 'sev', p: 'motor', v: 0.985, months: 18 }], result: '"I said I was careful," he tells them. "Then I met a lamp post."' },
          { label: 'Wish him luck', hint: 'No cost.', result: 'He goes anyway, in a van with your sticker on it.' } ] },

      { id: 'siti_head', who: 'siti', after: 'siti_flood', wait: 20, minLevel: 55, pic: 'class', title: 'Head teacher Siti has an idea',
        text: 'Teacher Siti is head of the school now. She wants to teach every class what insurance is: sharing, risk and reading page 14. She asks you for the book.',
        def: 0, choices: [
          { label: 'Write it without your logo', hint: 'It helps everyone, rivals too. Customers notice that.', cost: { fixed: 20000, prem: 0.003 }, trust: 2, sat: 2, cp: 3, result: 'Two hundred schools use it. Madam Helena orders a copy for her own staff.' },
          { label: 'Write it with your logo on every page', hint: '3% more new customers for 8 months, but the parents grumble.', cost: { fixed: 15000 }, trust: -1, sat: -1, mods: [{ k: 'newBiz', p: '*', v: 1.03, months: 8 }], result: 'A parent counts the logos: sixty-one.' } ] },
      { id: 'siti_pupil', who: 'siti', after: 'siti_head', wait: 24, minLevel: 110, pic: 'office', title: 'The girl from the front row',
        text: 'Do you remember the girl who asked whether the unlucky one gets a lot? She is an actuary now, and looking for a job. Siti has sent her to you with a letter and a box of chalk.',
        def: 0, choices: [
          { label: 'Hire her', hint: 'She finds mistakes nobody else saw: claims cost 1% less for 18 months.', cost: { fixed: 30000, prem: 0.004 }, trust: 2, mods: [{ k: 'sev', p: '*', v: 0.99, months: 18 }], result: 'On her first day she hangs a sentence above her desk: "Everyone puts in a little."' },
          { label: 'No job free this year', hint: 'No cost.', trust: -1, result: 'Madam Helena hires her on Tuesday.' } ] },

      { id: 'aishah_head', who: 'aishah', after: 'aishah_offer', wait: 20, minLevel: 60, pic: 'office', title: 'Aishah needs a second in command',
        text: 'The claims desk has become a floor. "I sign everything myself," says Aishah. "Last night I signed a birthday card as approved." She wants to train someone to share the work.',
        def: 0, choices: [
          { label: 'Give her a year to train two people', hint: 'The team is 4% slower for 3 months, then 6% faster for 15.', cost: { fixed: 20000, prem: 0.004 }, trust: 2, mods: [{ k: 'capacity', p: '*', v: 0.96, months: 3 }, { k: 'capacity', p: '*', v: 1.06, months: 18 }], result: 'She goes home at six. The first evening, nobody knows what to do with that.' },
          { label: 'Hire two people from outside', hint: 'Faster at once: 5% for 9 months. Her own team hoped for the job.', cost: { fixed: 30000, prem: 0.004 }, trust: -1, mods: [{ k: 'capacity', p: '*', v: 1.05, months: 9 }], result: 'They are very good. They also put milk in the wrong fridge.' } ] },
      { id: 'aishah_robot', who: 'aishah', after: 'aishah_head', wait: 24, minLevel: 95, pic: 'computer', title: 'A computer that says yes or no',
        text: 'A company sells a program that decides claims in one second. Aishah tested it. "It is fast," she says. "But it says no to old people twice as often, and it cannot tell me why."',
        def: 0, choices: [
          { label: 'Let it say yes, never no', hint: 'Easy claims go fast. A person looks at every "no". The team handles 8% more for a year.', cost: { fixed: 60000, prem: 0.006 }, trust: 2, cp: 3, mods: [{ k: 'capacity', p: '*', v: 1.08, months: 12 }], result: 'The easy half is paid in a second. For the hard half, there is Aishah.' },
          { label: 'Let it decide everything', hint: 'The team handles 15% more for a year. About an even chance that the regulator asks why.', cost: { fixed: 60000, prem: 0.004 }, chance: 0.5, trust: -2, failTrust: -2, mods: [{ k: 'capacity', p: '*', v: 1.15, months: 12 }], failMods: [{ k: 'newBiz', p: '*', v: 0.94, months: 8 }, { k: 'capacity', p: '*', v: 0.95, months: 4 }], result: 'It is quick, and quiet. Aishah keeps a list of its strangest answers.', failResult: 'An eighty-year-old is refused in one second. The newspaper needs only one more. You switch it off.' },
          { label: 'Not yet', hint: 'Nothing changes.', trust: 1, result: '"Ask me again when it can explain itself," says Aishah.' } ] },
      { id: 'aishah_letter', who: 'aishah', after: 'aishah_robot', wait: 24, minLevel: 140, pic: 'office', title: 'Aishah\'s ten thousandth claim',
        text: 'Aishah has closed her ten thousandth big claim. She keeps one letter from every year in a shoe box. "This is what we really make," she says. "Not policies. Mornings after."',
        def: 0, choices: [
          { label: 'Hang the letters in the entrance', hint: 'Everyone who walks in reads one. More customers stay for 18 months.', cost: { fixed: 10000 }, trust: 2, sat: 2, mods: [{ k: 'retention', p: '*', v: 1.003, months: 18 }], result: 'The first letter is about nasi lemak and a borrowed car.' },
          { label: 'Give her a gold watch', hint: 'A classic.', cost: { fixed: 25000 }, trust: 1, result: 'It is always five minutes fast. So is she.' } ] },

      // these two can come back
      { id: 'late_payers', who: 'aishah', after: 'aishah_lane', wait: 3, repeat: true, cooldownMonths: 40, pic: 'paper', title: 'Some customers pay late',
        text: '"About one customer in fifty has not paid this month," says Aishah. "Without a payment there is no cover. Do we end their policies or give them time?"',
        def: 0, choices: [
          { label: 'Give them 30 days and a phone call', hint: 'Costs a little staff time. Most of them pay.', cost: { fixed: 3000, prem: 0.004 }, trust: 1, sat: 1, result: 'Most had simply changed their bank card.' },
          { label: 'End the policies', hint: 'Clear and free, but fewer car customers stay for 3 months.', mods: [{ k: 'retention', p: 'car', v: 0.985, months: 3 }], result: 'The list is clean. So are some empty chairs in the waiting room.' } ] },
      { id: 'tow_trucks', who: 'tan', after: 'tan_sign', wait: 3, repeat: true, until: 'tan_retire', cooldownMonths: 44, pic: 'crash', title: 'Tow trucks are waiting at the crossroads',
        text: '"Before the police arrive, the tow truck is already there," says Uncle Tan. "They bring the car to a friend\'s workshop, and you get a big bill."',
        def: 0, choices: [
          { label: 'Give customers a number to call', hint: 'Your own tow line: motor claims cost 2% less for 9 months.', cost: { fixed: 9000, prem: 0.012 }, trust: 1, mods: [{ k: 'sev', p: 'motor', v: 0.98, months: 9 }], result: 'The number is on a sticker in every car.' },
          { label: 'Leave it', hint: 'No cost, but motor claims cost 1% more for 6 months.', mods: [{ k: 'sev', p: 'motor', v: 1.01, months: 6 }], result: 'The trucks keep waiting, and the bills keep coming.' } ] },

      { id: 'flood_backlog', trigger: 'flood', title: 'Flood claims are piling up',
        text: 'This month {claims} claims arrived across all your products, far more than your claims team can handle in a normal month. Customers are phoning to ask when they will be paid.',
        def: 0, choices: [
          { label: 'Hire temporary loss adjusters', hint: 'Claims get paid fast for 3 months. Customers notice.', cost: { fixed: 20000, prem: 0.06 }, sat: 3, mods: [{ k: 'capacity', p: '*', v: 1.6, months: 3 }], result: 'Extra adjusters start on Monday. The queue starts moving.' },
          { label: 'Fast-track small claims without inspection', hint: 'Free and fast, but some padded claims slip through (claims +6% for 2 months).', mods: [{ k: 'capacity', p: '*', v: 1.4, months: 2 }, { k: 'sev', p: '*', v: 1.06, months: 2 }], result: 'Small claims are paid on the phone. A few look generous.' },
          { label: 'Keep the normal process', hint: 'No cost, but expect a backlog and unhappier customers.', result: 'The team works overtime, but the queue keeps growing.' } ] },
      { id: 'fleet_deal', minLevel: 19, needs: ['car'], title: 'A big client wants a discount',
        text: 'A logistics company in Pasir Gudang wants to insure its {n} company cars with you, but only at {disc}% below your current price.',
        def: 2, choices: [
          { label: 'Accept the discount', hint: 'More premium straight away, but on a thin price.', add: { p: 'car', si: 1, share: 0.05, min: 60, price: 0.85 }, result: 'The contract is signed. Their cars join your book this month.' },
          { label: 'Counter-offer: half the discount', hint: 'About an even chance they agree.', chance: 0.5, add: { p: 'car', si: 1, share: 0.05, min: 60, price: 0.925 }, result: 'They agree to meet you halfway.', failResult: 'They walk away and sign with a rival.' },
          { label: 'Decline politely', hint: 'Nothing changes.', result: 'You keep your prices. They go elsewhere.' } ] },
      { id: 'workshop_fraud', needs: ['car'], title: 'A workshop is padding repair bills',
        text: 'Your claims team suspects a workshop in Skudai of inflating repair bills, and possibly staging accidents with tow-truck drivers.',
        def: 0, choices: [
          { label: 'Set up a fraud investigation unit', hint: 'Costs money now; motor claims about 5% cheaper for a year.', cost: { fixed: 30000, prem: 0.05 }, mods: [{ k: 'sev', p: 'motor', v: 0.95, months: 12 }], result: 'Investigators start reviewing claims from the suspect workshop.' },
          { label: 'Ignore it for now', hint: 'No cost, but the ring may grow.', chance: 0.5, mods: [{ k: 'sev', p: 'motor', v: 1.06, months: 6 }], result: 'Word spreads that you pay without questions. Motor claims creep up.', failResult: 'The workshop goes quiet. Lucky this time.' } ] },
      { id: 'viral_complaint', maxSatisfaction: 74, title: 'A complaint goes viral',
        text: 'A customer posted a video about waiting months for a claim. It has 200,000 views and the comments are not kind.',
        def: 0, choices: [
          { label: 'Apologise publicly and pay goodwill', hint: 'Small cost; satisfaction recovers.', cost: { fixed: 15000, prem: 0.015 }, sat: 8, result: 'Your apology video is shared almost as much as the complaint.' },
          { label: 'Stay quiet', hint: 'No cost, but fewer new customers for 3 months.', mods: [{ k: 'newBiz', p: '*', v: 0.8, months: 3 }], result: 'The story fades slowly. New enquiries dip.' } ] },
      { id: 'agency_commission', minLevel: 14, needs: ['car'], title: 'Your biggest agency wants more commission',
        text: 'The agency that sells a third of your car policies wants its commission raised by 30%, or it will push a rival insurer instead.',
        def: 1, choices: [
          { label: 'Agree', hint: 'Car commission +30% for a year; agents sell 20% more.', mods: [{ k: 'commission', p: 'car', v: 1.3, months: 12 }, { k: 'newBiz', p: 'car', v: 1.2, months: 12 }], result: 'The agency is happy and pushes your policies hard.' },
          { label: 'Refuse', hint: 'No extra cost, but 15% fewer new car customers for 6 months.', mods: [{ k: 'newBiz', p: 'car', v: 0.85, months: 6 }], result: 'The agency sulks and recommends a rival for a while.' } ] },
      { id: 'radio_campaign', minLevel: 8, title: 'An advertising offer',
        text: 'A popular Johor radio station offers a six-month advertising campaign, with your jingle played during the evening jam.',
        def: 1, choices: [
          { label: 'Buy the campaign', hint: 'Costs about 3 weeks of premium; 35% more new customers for 6 months.', cost: { fixed: 40000, prem: 0.2 }, mods: [{ k: 'newBiz', p: '*', v: 1.35, months: 6 }], result: 'Your jingle is stuck in everyone\'s head.' },
          { label: 'Pass', hint: 'Nothing changes.', result: 'You save the money.' } ] },
      { id: 'regulator_review', minLevel: 26, title: 'The regulator plans a review',
        text: 'The regulator will review how you set your reserves next quarter. You can prepare properly or do the minimum.',
        def: 0, choices: [
          { label: 'Hire an independent actuary to prepare', hint: 'Costs money; +15 Company Points for a clean review.', cost: { fixed: 60000, prem: 0.02 }, cp: 15, result: 'The review goes smoothly. The regulator notes your good practice.' },
          { label: 'Do the minimum', hint: 'Free, but about an even chance of a warning (-20 Company Points).', chance: 0.5, cp: -20, result: 'The regulator finds gaps and sends a formal warning.', failResult: 'The review passes without comment.' } ] },
      { id: 'claims_system', minLevel: 40, once: true, title: 'A new claims system',
        text: 'A software vendor offers a modern claims system: photos uploaded by phone, automatic checks, and payments in days.',
        def: 0, choices: [
          { label: 'Invest', hint: 'A big one-off cost; claims team handles 25% more for good.', cost: { fixed: 150000, prem: 0.3 }, sat: 2, mods: [{ k: 'capacity', p: '*', v: 1.25, months: 0 }], result: 'After a bumpy launch month, claims flow faster than ever.' },
          { label: 'Not now', hint: 'Nothing changes. The offer may come back.', result: 'You stay with the old system for now.' } ] },
      { id: 'pandemic_cover', trigger: 'pandemic', needsAny: ['travel', 'health'], title: 'Do our policies cover the pandemic?',
        text: 'Thousands of travel and medical claims linked to the virus are arriving. Some policy wordings are unclear about pandemics. Your lawyers say you could refuse many of them.',
        def: 0, choices: [
          { label: 'Pay every reasonable claim', hint: 'Costly now, but customers trust you (satisfaction +6).', sat: 6, result: 'You announce that pandemic claims will be paid. Customers notice.' },
          { label: 'Apply the exclusion strictly', hint: 'Medical and travel claims about 20% cheaper for 8 months, but satisfaction -10 and 15% fewer new customers for 6 months.', sat: -10,
            mods: [{ k: 'sev', p: 'health', v: 0.8, months: 8 }, { k: 'sev', p: 'travel', v: 0.8, months: 8 }, { k: 'newBiz', p: '*', v: 0.85, months: 6 }],
            result: 'Many claims are refused. The newspapers are not kind.' } ] },
      // Inspection findings (iteration 20): the inspector's warning comes with a choice
      { id: 'coins_offer', trigger: 'coins', title: 'Share a big risk?',
        text: '{client} wants {si} of cover. {insurer} invites you to share it. Lead and you take {leadShare} of the risk (about {leadPrem} a year in premium plus a fee from the others), set the terms and handle the claims. Follow and you take {followShare} (about {followPrem} a year) on their terms. Or pass.',
        def: 1, choices: [
          { label: 'Lead it', hint: 'The biggest share and a fee, but also the biggest claims.', act: 'partners:lead', result: 'You lead the deal. Your underwriters set the terms and the other insurers follow.' },
          { label: 'Follow', hint: 'A smaller share on the leader\'s terms. Less risk, less premium.', act: 'partners:follow', result: 'You take a share behind the leading insurer.' },
          { label: 'Pass', hint: 'Nothing changes.', act: 'partners:pass', result: 'You pass. Another insurer takes your place.' } ] },
      { id: 'partner_ask', trigger: 'partner', title: 'A sales partner wants a bigger cut',
        text: '{partner} sells a lot of your policies and asks for 3 more points of commission on the policies it sells. It says a competitor offered more.',
        def: 0, choices: [
          { label: 'Agree', hint: 'Commission on the partner\'s sales rises by 3 points. The customers keep coming.', act: 'partners:raise', result: 'The partner is happy and keeps selling your policies.' },
          { label: 'Refuse', hint: 'About an even chance they leave and stop selling your policies.', chance: 0.5, act: 'partners:leave', result: 'The partner ends the agreement and moves to a competitor.', failResult: 'The partner grumbles but stays on the old terms.' } ] },
      /* Shariah committee cards (iteration 26): a takaful operator must follow its Shariah committee's rulings */
      { id: 'shariah_shares', needs: ['tcar'], cooldownMonths: 60, title: 'The Shariah committee: shares that are no longer allowed',
        text: 'A company whose shares the takaful fund holds has opened a gambling business. Your Shariah committee rules that its shares are no longer Shariah-compliant. The fund holds about {held} of them.',
        def: 0, choices: [
          { label: 'Sell them now', hint: 'The fund sells at today\'s low price and loses about {loss}. Nothing else changes.', act: 'takaful:sell', result: 'The fund sells the shares. The committee records that the fund is clean again.' },
          { label: 'Keep them, give the dividends to charity', hint: 'Allowed for a short while ("purifying" the income), but if a newspaper hears of it, takaful customers turn away.', chance: 0.5,
            mods: [{ k: 'newBiz', p: 'takaful', v: 0.88, months: 12 }], result: 'A newspaper runs the story: "Takaful fund holds casino shares." New takaful customers fall for a year.', failResult: 'The dividends go to charity and the shares are sold quietly a few months later.' } ] },
      { id: 'shariah_late', needs: ['tcar'], cooldownMonths: 120, title: 'A charge for late contributions?',
        text: 'Some takaful customers pay their contributions late. Your finance team wants a late-payment charge, like a conventional insurer\'s. The Shariah committee says any such charge cannot be the company\'s income.',
        def: 0, choices: [
          { label: 'Charge it, give it to charity', hint: 'No income for you, but customers pay on time: takaful renewals a little better for a year.', mods: [{ k: 'retention', p: 'takaful', v: 1.01, months: 12 }], result: 'The charge goes to a flood relief charity. Late payments fall.' },
          { label: 'Charge it and keep it', hint: 'Against the committee\'s ruling.', mods: [{ k: 'newBiz', p: 'takaful', v: 0.9, months: 12 }], result: 'The committee objects in its yearly report and the papers notice. You give the money away after all, and new takaful customers fall for a year.' },
          { label: 'No charge', hint: 'Nothing changes.', result: 'Late payers are reminded by letter.' } ] },
      { id: 'shariah_hibah', trigger: 'flood', needs: ['thome'], title: 'A gift from the fund after the floods?',
        text: 'Some takaful home participants lost things their cover does not include. The Shariah committee suggests a hibah (a gift) from the participants\' fund: about {gift}.',
        def: 1, choices: [
          { label: 'Give the hibah', hint: 'The fund pays {gift}: a smaller surplus this year. Takaful customers and the papers notice.', act: 'takaful:hibah', sat: 1, mods: [{ k: 'newBiz', p: 'takaful', v: 1.1, months: 12 }], result: 'The gift reaches 300 families. Takaful sign-ups rise.' },
          { label: 'Keep the fund for claims', hint: 'Nothing changes; the surplus stays bigger.', result: 'The committee accepts that the fund must first pay its claims.' } ] },
      { id: 'buy_book', trigger: 'book', title: 'Buy another insurer\'s customers?',
        text: '{seller} is short of capital and wants to sell its {prod} customers: about {n} policies, paying about {prem} a year. The price is {cost}. They come at their old prices, a little below the market, and renew with you as their month comes round.',
        def: 1, choices: [
          { label: 'Buy them', hint: 'Pay {cost} now. Some will leave at their first renewal if your price is higher.', act: 'partners:buy', result: 'The customers move over. Welcome letters go out this week.' },
          { label: 'Decline', hint: 'Nothing changes.', result: 'You decline. Another insurer buys them.' } ] },
      { id: 'insp_reserves', trigger: 'inspection', title: 'The inspector says your reserves are too thin',
        text: 'The regulator\'s inspector found that you hold less for unpaid claims than your own claims records support. You have {deadline} to fix it.',
        def: 0, choices: [
          { label: 'Strengthen reserves now', hint: 'Switch to normal reserves at once. Profit takes a one-off hit; the warning is closed.', act: 'reservesNormal', result: 'You top up your reserves. The inspector closes the finding.' },
          { label: 'Fix it before the deadline', hint: 'Nothing changes now. If reserves are still optimistic at the deadline, you are fined.', result: 'You promise the regulator a plan.' } ] },
      { id: 'insp_claims', trigger: 'inspection', title: 'The inspector says customers wait too long',
        text: 'The regulator\'s inspector found complaints about slow claims payments. Satisfaction must be back above {sat} and the backlog cleared within {deadline}.',
        def: 0, choices: [
          { label: 'Bring in a claims firm for 6 months', hint: 'Costs money; claims team +40% for 6 months.', cost: { fixed: 40000, prem: 0.03 }, mods: [{ k: 'capacity', p: '*', v: 1.4, months: 6 }], result: 'A claims firm starts next week. The queue starts moving.' },
          { label: 'Manage with the team we have', hint: 'Free. If customers are still unhappy at the deadline, you are fined.', result: 'The team is asked to work faster.' } ] },
      { id: 'insp_pricing', trigger: 'inspection', title: 'The inspector says some prices are too low',
        text: 'The regulator\'s inspector found customer groups priced far below what their claims cost, which puts your solvency at risk. Fix it within {deadline}.',
        def: 0, choices: [
          { label: 'Raise those prices to the minimum now', hint: 'Every group priced below 85% of the market goes up to 85%. Some customers will leave.', act: 'pricesFloor', result: 'The lowest prices go up from today.' },
          { label: 'Fix it before the deadline', hint: 'Nothing changes now. If prices are still too low at the deadline, you are fined.', result: 'You promise the regulator a plan.' } ] },
      { id: 'flood_relief', trigger: 'flood_after', title: 'Help flood victims?',
        text: 'Families in the flooded areas are cleaning up. A local relief fund asks businesses for donations.',
        def: 1, choices: [
          { label: 'Donate to the relief fund', hint: 'A modest cost; people remember (satisfaction up, a few more new customers for 6 months).', cost: { fixed: 50000, prem: 0.01 }, sat: 4, cp: 5, mods: [{ k: 'newBiz', p: '*', v: 1.1, months: 6 }], result: 'Your staff join the clean-up in company T-shirts.' },
          { label: 'Not this time', hint: 'Nothing changes.', result: 'You focus on paying claims.' } ] }
    ],

    flavourNews: [
      'Heavy rain forecast in Johor this week',
      'Causeway traffic heavy ahead of the long weekend',
      'New highway interchange opens near Iskandar Puteri',
      'Used car sales steady in Johor Bahru, dealers say',
      'Motorcycle delivery riders call for safer road lanes',
      'Workshop association warns of rising labour costs',
      'Property launches pick up in Tebrau corridor',
      'Johor port handles record container volume',
      'Balik kampung exodus expected ahead of Hari Raya',
      'Chinese New Year travel bookings rise',
      'School holidays: families plan trips across the region',
      'Regulator reminds insurers to settle claims promptly',
      'Industry group launches road safety campaign in JB'
    ]
  };

  // Points needed for every level, spread evenly between the `ladder.pace` points (rounded to 5)
  (function () {
    const L = IT.CONFIG.ladder, th = [];
    for (let lvl = 1; lvl <= L.maxLevel; lvl++) {
      let i = 0; while (i < L.pace.length - 2 && lvl > L.pace[i + 1][0]) i++;
      const [l0, c0] = L.pace[i], [l1, c1] = L.pace[i + 1];
      th.push(Math.round((c0 + (c1 - c0) * (lvl - l0) / (l1 - l0)) / 5) * 5);
    }
    IT.CONFIG.levelThresholds = th;
  })();
})(globalThis.IT = globalThis.IT || {});
