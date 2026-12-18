/* =====================================================================
   LEARNING LAYER - glossary, product tips and "just in time" tips
   Each concept is explained with a simple analogy first, then the detail.
   ===================================================================== */
(function (IT) {
  'use strict';

  const GLOSSARY = {
    premium: { term: 'Premium', analogy: 'Like a monthly gym fee: everyone pays a little, whether or not they use the gym that month.',
      detail: 'The price a customer pays for cover. You set it per product and customer group. Higher premium means more margin per customer but fewer customers.' },
    frequency: { term: 'Claim frequency', analogy: 'How many raindrops fall.',
      detail: 'How often claims happen, e.g. 12 claims per 100 cars per year. Young drivers and delivery riders claim more often.' },
    severity: { term: 'Claim severity', analogy: 'How big each raindrop is.',
      detail: 'How much a claim costs. Most are small (a scratched bumper), a few are huge (a total loss or serious injury).' },
    lossRatio: { term: 'Loss ratio', analogy: 'Out of every RM 100 of premium, how much went back out to pay claims.',
      detail: 'Claims cost divided by premium. 65% means RM 65 of every RM 100 went on claims.' },
    expenseRatio: { term: 'Expense ratio', analogy: 'The cost of keeping the shop open.',
      detail: 'Staff, rent, agent commission, claims handling and reinsurance, divided by premium.' },
    combinedRatio: { term: 'Combined ratio', analogy: 'Total spent per RM 100 earned. Under 100 you keep the change.',
      detail: 'Loss ratio + expense ratio. Under 100% means an underwriting profit: the insurance itself made money.' },
    reserves: { term: 'Reserves', analogy: 'Envelopes of cash labelled "already promised".',
      detail: 'Money set aside for claims that have happened but are not paid yet, including ones not yet reported (IBNR). That cash is not really yours.' },
    ibnr: { term: 'IBNR', analogy: 'Accidents that happened last week that nobody has told you about yet.',
      detail: '"Incurred but not reported". For long-tail products (engineering, workmen\'s comp) claims arrive months later, so you hold money for them in advance.' },
    capital: { term: 'Capital', analogy: 'What would be left if you paid every promise today.',
      detail: 'Cash minus reserves. This is your safety cushion against bad luck.' },
    solvency: { term: 'Solvency ratio', analogy: 'How thick your safety cushion is compared to the size the regulator wants.',
      detail: 'Capital divided by required capital. Above 150% is comfortable, below 100% is a breach. If cash runs out, or capital stays below zero for two quarter-ends, the game ends.' },
    climate: { term: 'Climate change (in insurance)', analogy: 'Like a river that rises a few centimetres every year: each year\'s flood line is a little higher than the last.',
      detail: 'Floods become more frequent and more severe over time. Prices based only on past claims are always a bit too low. In this game, flood chances grow about 3% a year (an invented, illustrative number).' },
    exclusion: { term: 'Exclusion', analogy: 'The small print that says "not covered", like a phone warranty that excludes water damage.',
      detail: 'A part of the policy wording that removes cover for something specific, such as pandemics or war. Applying an exclusion saves money but can anger customers if they did not expect it.' },
    hardMarket: { term: 'Hard and soft market', analogy: 'Like hotel prices after a big festival: when demand for cover jumps after disasters, prices go up; in quiet years they drift down.',
      detail: 'After big losses, reinsurers and insurers raise prices and tighten terms ("hard market"). After quiet years, competition pushes prices down ("soft market").' },
    reinsurance: { term: 'Reinsurance', analogy: 'Insurance for the insurer: you pay a bigger company to take the worst part of huge losses.',
      detail: 'Costs money every month. In return it pays most of any claim above a set amount, and most of a disaster (like a flood) above a set total. The reinsurer prices it on what it expects to pay you back, plus its margin: products with big claims (factories, liability) cost far more to reinsure than motorcycles. Over the years you pay a little more than you get back; what you buy is protection from the one year that could sink you.' },
    commission: { term: 'Commission', analogy: 'The finder\'s fee you pay a property agent for bringing you a tenant.',
      detail: 'Agents sell most general insurance in Malaysia. They keep a share of each premium they sell, from about 8% on third-party car cover to 25% on travel. It is part of the expense ratio.' },
    retention: { term: 'Retention', analogy: 'How many regulars come back to your stall.',
      detail: 'The share of customers who renew when their policy is due. Price rises and slow claims payments make people leave.' },
    longTail: { term: 'Long tail', analogy: 'Rain that takes years to reach the ground.',
      detail: 'Claims that are reported or settled long after the accident. Profits on long-tail products look good early and can turn bad later.' },
    correlation: { term: 'Correlated risk', analogy: 'When it rains, every umbrella seller gets busy on the same day.',
      detail: 'Claims that tend to happen together because one cause hits many customers at once: a drought for every farmer in a district, a disease outbreak for every poultry farm, a storm for every fishing boat. Correlated claims make a year far worse than the average, so they need more capital and reinsurance than the average suggests.' },
    diversification: { term: 'Spreading risk (diversification)', analogy: 'Not keeping all your eggs in one basket: if one basket falls, the others are still whole.',
      detail: 'An insurer with customers in many districts and products is hit less hard by any one flood or bad season. One flood in Segamat hurts a company that sells all over Johor much less than one that sells only in Segamat.' },
    accumulation: { term: 'Accumulation (concentration of risk)', analogy: 'Many eggs in one basket: one accident breaks all of them at once.',
      detail: 'Many customers who can all claim from the same event, such as every house along one flood-prone river. Flood-prone districts often have fewer competing insurers and more customers looking for cover, which is tempting, but the claims all arrive together.' },
    bizInterruption: { term: 'Business interruption', analogy: 'A stall owner whose stall burns down loses the stall AND every day of sales until it is rebuilt.',
      detail: 'Cover for the income a business loses while it is shut after damage. It is sold alongside property cover, and it claims when the property claims: a big factory fire brings a property claim and an interruption claim together.' },
    economicCycle: { term: 'Economic cycle', analogy: 'Good harvest years and lean years, but for the whole economy.',
      detail: 'The economy moves through good years and bad years, roughly every eight years in this game. In bad years more businesses fail to pay their bills, so trade credit claims rise. A recession makes it much worse for a year.' },
    liability: { term: 'Liability insurance', analogy: 'Paying for the broken window when your child\'s football goes through the neighbour\'s glass.',
      detail: 'Cover for the damage a business does to OTHER people: a shopper who slips, a faulty product, a professional\'s mistake. The person hurt has to find out and make a claim, often years later, so liability claims are long-tail.' },
    reserveDeterioration: { term: 'Reserve deterioration', analogy: 'Budgeting RM 500 for a car repair that turns out to cost RM 700.',
      detail: 'When claims already on the books turn out to cost more than the reserves set aside for them. A court ruling that raises damages makes every open liability claim dearer at once, and the extra cost lands in this year\'s results.' },
    pricingUncertainty: { term: 'Pricing without history', analogy: 'Guessing the price of a new dish before anyone has ordered it.',
      detail: 'For a new kind of risk such as cyber, there are too few past claims to know the right price. Everyone guesses. In this game each career has its own true level of cyber claims, and only your claims tell you whether the market price is too high or too low.' },
    seasonality: { term: 'Seasonality', analogy: 'Busy and quiet seasons, like a durian stall.',
      detail: 'Claims rise in the monsoon (Nov-Jan), around Hari Raya and Chinese New Year (balik kampung traffic), and travel claims spike in school holidays.' }
  };

  // Shown when a product licence is granted
  const PRODUCT_TIPS = {
    car: 'Private car cover pays to repair or replace a customer\'s own car and pays others they hurt. Claims are frequent and mostly small-to-medium, but a flood can bring hundreds at once.',
    moto: 'Motorcycle riders claim very often and injuries can be costly. Premiums are small, so you need many customers and tight pricing. Delivery riders are the riskiest group.',
    tpo: 'Third-party-only cover pays for damage the driver causes to OTHERS, not their own car. It is cheap, and customers shop on price, so a small price rise loses many of them.',
    fleet: 'Fleets are a few big customers with big premiums. One lost fleet hurts, and one bad accident season for a logistics firm moves your whole result. That is "concentrated risk".',
    pa: 'Personal accident pays fixed sums for injuries. Claims are rare and moderate, so with sensible pricing it is a steady earner. Agents earn high commission on it.',
    home: 'Home and fire cover is quiet for months, then a house fire or a flood brings a huge bill. Keep strong reserves and consider reinsurance before growing it.',
    travel: 'Travel insurance sells and claims in waves: Hari Raya, Chinese New Year and school holidays. Expect busy, lumpy months.',
    health: 'Medical costs rise faster than general prices (medical inflation). If you do not raise premiums every year, a profitable book quietly turns into a loss-maker.',
    marine: 'Marine cargo covers goods moving through the port. Claims are few but can be very large. A single lost container ship cargo can wipe out a year of premium.',
    eng: 'Engineering cover protects construction projects. Claims arrive months after the event and settle years later (long tail). Today\'s profit may not be real until much later.',
    plant: 'Plantation cover protects oil palm and rubber estates against fire, flood and wind. Few customers, big policies, and weather risk: one dry season of fires or one monsoon flood can bring many large claims together. Sold once you have a branch in Kluang, Kota Tinggi or Segamat.',
    crop: 'Crop cover pays smallholders when a harvest fails. The catch: one bad season (a drought, a flood) hits every farmer at once, so claims all arrive together. That is why real crop insurance is rare in Malaysia and mostly government-backed. Sold once you have a branch in Pontian or Tangkak.',
    stock: 'Livestock and aquaculture cover pays poultry, fish and prawn farmers for stock lost to disease, floods or power cuts. Disease spreads from farm to farm, so one outbreak brings many claims. Sold once you have a branch in Kluang, Pontian or Muar.',
    boat: 'Fishing boat cover pays for boats, engines and nets. Most claims come in the monsoon, when storms catch boats at sea or at their moorings, so expect a quiet year and a busy few months. Sold once you have a branch in Mersing or Pontian.',
    iar: 'Industrial all risks covers factories and plants against fire, explosion, flood and breakdown. Few customers, very large policies, and rare but huge claims: one refinery fire can cost more than a year of premium. Reinsurance matters here.',
    bi: 'Business interruption pays the income a factory or warehouse loses while it is shut after damage. It only sells alongside industrial all risks or warehouse cover, and it claims together with them: a big fire brings both claims at once. Needs one of those licences first.',
    ware: 'Warehouse and stock cover protects logistics warehouses and the goods inside. Most warehouses sit in the Senai and Kulai logistics parks, so one big fire there can spread to neighbours: several claims from one event. Sold best with a branch in Kulai.',
    git: 'Goods in transit covers loads on lorries: theft, accidents and damage in handling. Claims are frequent and small to medium. Cross-border loads over the Causeway are riskier and pay more.',
    plantm: 'Plant and machinery covers cranes, excavators and factory machines. A crane collapse is rare and expensive; breakdowns are more common and smaller.',
    credit: 'Trade credit pays a business when its customer does not pay its bills. Claims follow the economy: quiet in good years, then a wave of unpaid invoices in a downturn. A recession can turn a profitable year into a loss.',
    pl: 'Public liability pays when a business hurts the public: a shopper slips, a signboard falls, guests get food poisoning. Many claims arrive a year or more after the accident, and take years to settle, so today\'s profit is only a first guess (long tail).',
    prodl: 'Product liability pays when goods a manufacturer sold hurt someone or must be recalled. Muar\'s furniture makers export worldwide, so a claim can come from overseas years later. Long tail, with rare, very large claims.',
    cyber: 'Cyber pays businesses hit by hackers, ransomware and data leaks. Claims come quickly, but nobody has much claims history, so the market price is a guess: in some careers it is too cheap, in others too dear. Watch your own loss ratio and adjust. Ransomware waves bring many claims at once.',
    pi: 'Professional indemnity pays when a doctor, engineer, accountant or lawyer makes a costly mistake. Claims are few but large, and are often made years after the work, so it has the longest tail in the game.',
    wc: 'Workmen\'s compensation pays workers injured on the job. It is regulated and long-tailed: injuries can take years to settle, so you hold reserves for a long time.'
  };

  // Just-in-time tips: shown once, when the concept first matters
  const TIPS = {
    welcome: { title: 'Welcome to Johor Bahru', text: 'You run a small general insurer selling private car cover. Each turn is one month. The "First steps" list on the Dashboard walks you through your first quarter: about 10 minutes.' },
    premium: { title: 'Pricing tip', text: GLOSSARY.premium.analogy + ' Price above the market and fewer people buy; price below and you may not cover your claims. Keep each group\'s loss-ratio bar inside the shaded 60-70% band.' },
    'screen:claims': { title: 'The Claims desk', text: 'Every claim your customers make lands here. Think of it as the queue at a service counter: if too many arrive at once, people wait, and waiting customers get unhappy and leave.' },
    'screen:policies': { title: 'The Policy register', text: 'Your list of customers. Each policy lasts a year and renews in the same month, so a price change reaches customers gradually as their renewal month comes round.' },
    'screen:reports': { title: 'The Management report', text: 'What a board of directors would read. Start with the combined ratio chart: below the 100% line the insurance itself makes money.' },
    'screen:map': { title: 'The Johor map', text: 'The whole state with its 10 districts. Each pin is a claim, each circle is where your customers live. Districts marked "Permit ready" can be opened now. "Greater JB" zooms into Johor Bahru and Kulai. Turn on "Show flood risk" to see why some places flood again and again.' },
    'screen:licences': { title: 'Licences', text: 'Like a driving licence for each product: you need the right level, the fee, and enough capital left over. The regulator wants proof you can pay claims in a bad year.' },
    'screen:reinsurance': { title: 'Reinsurance', text: GLOSSARY.reinsurance.analogy + ' It costs money every month, so it lowers profit in good years and saves you in bad ones.' },
    firstSteps: { title: 'First steps done', text: 'You know the basic loop now: set prices, play months, read the quarterly report, adjust. From here, grow carefully and level up to unlock new products.' },
    claims: { title: 'Your first claims', text: 'Claims arrive at random. ' + GLOSSARY.frequency.term + ' is how many; ' + GLOSSARY.severity.term + ' is how big. Most are small, a few are very large.' },
    reserves: { title: 'What are reserves?', text: GLOSSARY.reserves.analogy + ' ' + GLOSSARY.reserves.detail },
    lossRatio: { title: 'Your first quarter report', text: 'The combined ratio is the key number: under 100% means the insurance made money. It is the loss ratio (claims) plus the expense ratio (costs).' },
    solvency: { title: 'Solvency warning', text: GLOSSARY.solvency.analogy + ' ' + GLOSSARY.solvency.detail },
    reinsurance: { title: 'Reinsurance is available', text: GLOSSARY.reinsurance.analogy + ' Set it up on the Reinsurance screen.' },
    flood: { title: 'Flood!', text: 'A flood brings many claims in a single month, mostly from low-lying areas. This is a "catastrophe": reinsurance disaster cover is designed for exactly this.' },
    district: { title: 'A new district', text: 'A branch office brings new customers from that district from next month on. Each district has its own weather: a flood hits only the districts it reaches. Spread across several districts, so one flood cannot sink you, and think twice before piling into the cheap, flood-prone ones.' },
    licence: { title: 'A new product is available', text: 'Levelling up makes a product available, but you still need to buy the licence and show enough capital. See the Licences screen.' }
  };

  IT.learn = { GLOSSARY, PRODUCT_TIPS, TIPS };
})(globalThis.IT = globalThis.IT || {});
