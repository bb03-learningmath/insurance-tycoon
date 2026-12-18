/* =====================================================================
   STORIES - one-line human stories for claims
   Every claim already has a product, an insured item, a cause, an area
   and an amount. This turns them into a sentence, so the player sees
   people instead of numbers. Names and businesses are made up.
   The story is picked from the claim number, so the same claim always
   tells the same story (it does not touch the game's random numbers).
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt;

  const PEOPLE = ['Aiman', 'Siti', 'Farid', 'Nurul', 'Hafiz', 'Aisyah', 'Zul', 'Mei Ling', 'Wei Jie', 'Kok Leong', 'Jia Hui', 'Ah Seng',
    'Priya', 'Ravi', 'Kavitha', 'Arjun', 'Shalini', 'Daniel', 'Jason', 'Michelle', 'Amirah', 'Hakim', 'Yee Wen', 'Suresh'];
  const FIRMS = { fleet: ['a logistics firm', 'a furniture maker', 'a courier company', 'a building supplier'],
    marine: ['an electronics exporter', 'a palm oil trader', 'a frozen food importer', 'a rubber goods maker'],
    eng: ['a property developer', 'a road contractor', 'a factory builder', 'a port contractor'],
    wc: ['a construction contractor', 'a furniture factory', 'an oil palm estate', 'a food processing plant'],
    plant: ['an oil palm estate', 'a rubber estate', 'a family estate', 'an estate cooperative'],
    iar: ['an electronics maker', 'a food processor', 'a furniture manufacturer', 'a chemical plant'],
    bi: ['a glove maker', 'a snack factory', 'a logistics company', 'a trading house'],
    ware: ['a logistics company', 'a supermarket chain', 'a cold-chain operator', 'an online retailer'],
    git: ['a haulier', 'a Causeway freight firm', 'a courier company', 'a removals firm'],
    plantm: ['a crane hire firm', 'a road builder', 'a port operator', 'a quarry'],
    credit: ['a furniture exporter', 'an electronics supplier', 'a food wholesaler', 'a textile trader'],
    pl: ['a mamak restaurant', 'a shopping mall', 'a hotel', 'a night market operator', 'an events company'],
    cyber: ['an online shop', 'a private clinic', 'a tuition centre', 'a logistics office', 'a law firm'] };

  // phrases by cause; {who} {item} {area}
  const CAUSE = {
    'Collision': ["{who}'s {item} was hit at a traffic light in {area}", "{who} rear-ended a lorry in {area} traffic", "{who}'s {item} was sideswiped near {area}"],
    'Windscreen': ["A stone from a lorry cracked {who}'s windscreen near {area}"],
    'Theft': ["{who}'s {item} was stolen outside a mamak stall in {area}", "{who}'s {item} disappeared overnight in {area}"],
    'Fire': ["{who}'s {item} caught fire on the road in {area}", "A fire damaged {who}'s {item} in {area}"],
    'Rider injury': ["{who} was hurt after a fall on a wet road in {area}"],
    'Skid': ["{who}'s {item} skidded on a slippery road in {area}"],
    'Third-party vehicle damage': ["{who} scraped another car in a {area} car park"],
    'Third-party injury': ["A pedestrian was hurt by {who}'s vehicle in {area}"],
    'Property damage': ["{who}'s car hit a shop's front wall in {area}"],
    'Cargo-vehicle accident': ["A lorry from {who} overturned near {area}"],
    'Accidental injury': ["{who} was injured playing futsal in {area}"],
    'Fracture': ["{who} broke an arm after a fall at home in {area}"],
    'Hospitalisation': ["{who} spent a week in hospital after an accident in {area}"],
    'Permanent disability': ["{who} was left with a lasting injury after an accident in {area}"],
    'Burst pipe': ["A burst pipe flooded {who}'s {item} in {area}"],
    'Burglary': ["Burglars broke into {who}'s {item} in {area}"],
    'Storm damage': ["A storm tore the roof off {who}'s {item} in {area}"],
    'Electrical fire': ["Faulty wiring started a fire in {who}'s {item} in {area}"],
    'Flight delay': ["{who}'s flight from Senai was delayed overnight"],
    'Lost baggage': ["{who}'s suitcase never arrived after a trip"],
    'Overseas medical': ["{who} fell ill abroad and needed a doctor"],
    'Trip cancellation': ["{who} had to cancel a family trip at the last minute"],
    'Hospital admission': ["{who} was admitted to hospital in {area}"],
    'Surgery': ["{who} needed surgery at a hospital near {area}"],
    'Dengue treatment': ["{who} was treated for dengue in {area}"],
    'Outpatient cancer care': ["{who} started a course of cancer treatment"],
    'Cargo damage': ["Goods shipped by {who} arrived damaged"],
    'Container lost': ["A container belonging to {who} was lost at sea"],
    'Water damage': ["Seawater got into cargo shipped by {who}"],
    'Theft at port': ["Cargo from {who} went missing at the port"],
    'Structural collapse': ["Part of a building site run by {who} collapsed in {area}"],
    'Flood on site': ["Floodwater swamped a building site run by {who} in {area}"],
    'Machinery breakdown': ["A crane broke down on a site run by {who} in {area}"],
    'Fall from height': ["A worker at {who} fell from scaffolding in {area}"],
    'Workplace injury': ["A worker at {who} was injured on the job in {area}"],
    'Machinery injury': ["A worker at {who} was hurt by a machine in {area}"],
    'Staged accident': ["A suspicious crash involving {who}'s {item} was reported in {area}"],
    'Storm damage at port': ["A storm at the port damaged cargo shipped by {who}"],
    'Respiratory illness': ["{who} needed treatment for breathing problems during the haze"],
    'Pandemic illness': ["{who} fell ill with the new virus", "{who} was hospitalised with the new virus near {area}"],
    'Occupational illness': ["A long-serving worker at {who} fell ill from years of dust"],
    'Estate fire': ["Fire swept through part of {who} near {area}", "A dry-season fire burnt rows of young palms at {who} near {area}"],
    'Windstorm damage': ["A windstorm flattened trees at {who} near {area}"],
    'Estate flooding': ["Floodwater stood for weeks at {who} near {area}"],
    'Lightning strike': ["Lightning set fire to the mill at {who} near {area}"],
    'Crop failure': ["{who}'s {item} near {area} lost most of a season's crop", "The harvest at {who}'s {item} in {area} failed after weeks without rain"],
    'Crop flooding': ["Floodwater drowned {who}'s {item} near {area}"],
    'Pest damage': ["Pests stripped {who}'s {item} in {area}"],
    'Storm damage to crops': ["A storm battered {who}'s {item} near {area}"],
    'Disease loss': ["Disease swept through {who}'s {item} near {area}", "{who} lost most of the stock at a {item} in {area} to disease"],
    'Pond flooding': ["Floodwater washed the prawns out of {who}'s {item} in {area}"],
    'Power failure': ["A power cut stopped the pumps at {who}'s {item} in {area}"],
    'Water pollution': ["Polluted water killed the fish at {who}'s {item} near {area}"],
    'Boat wrecked in storm': ["{who}'s {item} was wrecked at its mooring in {area}", "A storm drove {who}'s {item} onto the rocks off {area}"],
    'Engine failure at sea': ["{who}'s {item} broke down at sea and was towed back to {area}"],
    'Collision at sea': ["{who}'s {item} collided with another boat off {area}"],
    'Nets lost': ["{who} lost a full set of nets off {area}"],
    'Factory fire': ["A fire gutted the production line at {who} in {area}", "Fire broke out in the {item} of {who} in {area}"],
    'Explosion': ["A boiler explosion damaged the {item} of {who} in {area}"],
    'Flood damage to factory': ["Floodwater stopped the machines at {who} in {area}"],
    'Business shut after a fire': ["{who} in {area} lost three months of sales after a fire closed its {item}"],
    'Business shut after a flood': ["{who} in {area} could not open for weeks after a flood"],
    'Supplier fire': ["A fire at a key supplier stopped production at {who} in {area}"],
    'Power grid failure': ["A long power cut shut {who} in {area} for days"],
    'Warehouse fire': ["Fire destroyed the stock in {who}'s {item} in {area}", "A forklift battery fire spread through {who}'s {item} in {area}"],
    'Stock theft': ["Thieves emptied part of {who}'s {item} in {area} overnight"],
    'Roof collapse': ["The roof of {who}'s {item} in {area} gave way in heavy rain"],
    'Flood damage to stock': ["Floodwater ruined the stock in {who}'s {item} in {area}"],
    'Cargo theft': ["A {item} belonging to {who} was stolen from a lay-by near {area}"],
    'Lorry accident': ["A lorry carrying a {item} for {who} overturned near {area}"],
    'Goods damaged in handling': ["A {item} for {who} was dropped while loading in {area}"],
    'Hijacked lorry': ["A lorry with a {item} for {who} was hijacked on the road out of {area}"],
    'Crane collapse': ["A {item} owned by {who} collapsed on a site in {area}"],
    'Excavator overturned': ["An {item} from {who} rolled over on a slope near {area}"],
    'Theft of equipment': ["An {item} belonging to {who} vanished from a site in {area}"],
    'Buyer went bust': ["A customer of {who} in {area} went bust owing months of invoices"],
    'Buyer paid very late': ["A buyer of {who} in {area} stopped paying for six months"],
    'Overseas buyer defaulted': ["An overseas buyer never paid {who} for a shipment from {area}"],
    'Customer slipped on a wet floor': ["A shopper slipped on a wet floor at {who} in {area} and is suing", "A diner broke a hip on a wet floor at {who} in {area}"],
    'Injury at an event': ["A crowd surge hurt visitors at an event run by {who} in {area}"],
    'Falling signboard': ["A signboard from {who} fell on a parked car and a passer-by in {area}"],
    'Food poisoning': ["Twenty guests fell ill after a wedding dinner catered by {who} in {area}"],
    'Faulty product injury': ["A child was hurt by a faulty product from {who} in {area}", "A buyer was burnt by a faulty heater made by {who} in {area}"],
    'Product recall': ["{who} in {area} had to recall a whole batch of goods"],
    'Furniture collapse': ["A bunk bed from {who} in {area} collapsed in a buyer's home overseas"],
    'Contaminated food': ["A batch of snacks from {who} in {area} was found contaminated"],
    'Ransomware attack': ["Hackers locked every computer at {who} in {area} and demanded a ransom", "Ransomware shut {who} in {area} for a week"],
    'Customer data leak': ["Customer records from {who} in {area} were leaked online"],
    'Hacked payment email': ["A fake supplier email tricked {who} in {area} into paying the wrong bank account"],
    'Website taken down': ["Attackers knocked {who}'s website in {area} offline for days"],
    'Medical negligence': ["A patient is suing {who} in {area} over a missed diagnosis"],
    'Design error': ["Cracks in a building designed by {who} in {area} led to a claim"],
    'Accounting mistake': ["An error in accounts prepared by {who} in {area} cost a client a large tax bill"],
    'Wrong legal advice': ["A client of {who} in {area} lost a property deal after wrong advice"],
    'Court ruling': ["A court ruling raised the damages owed by {who} in {area}"]
  };
  const FLOOD = ["Floodwater reached {who}'s {item} in {area}", "{who}'s {item} was caught in floodwater in {area}"];

  const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; return h >>> 0; };

  function who(c) {
    const h = hash(c.id);
    const prod = IT.products.get(c.p);
    if (prod.itemCauses) { const it = prod.items[c.item] || 'business'; return (/^[aeiou]/i.test(it) ? 'an ' : 'a ') + it; }  // the business the cause belongs to
    if (FIRMS[c.p]) return FIRMS[c.p][h % FIRMS[c.p].length];
    return PEOPLE[h % PEOPLE.length];
  }

  function sentence(c) {
    const prod = IT.products.get(c.p);
    let area = IT.CONFIG.areas[c.loc] ? IT.CONFIG.areas[c.loc].name : 'Johor Bahru';
    if (c.d) { const d = IT.districts.get(c.d); area = d.towns && d.towns.length ? d.towns[hash(c.id + 3) % d.towns.length] : d.name; }
    const item = (prod.items[c.item] || prod.unit || 'property').split(' ').map(w => /^[A-Z0-9]{2,}$/.test(w) || /\d/.test(w) ? w : w.toLowerCase()).join(' ');
    const list = CAUSE[c.cause] || (/flood/i.test(c.cause || '') ? FLOOD : ["{who} claimed for damage to their {item} in {area}"]);
    const t = list[hash(c.id + 7) % list.length];
    let s = t.replace('{who}', who(c)).replace('{item}', item).replace('{area}', area);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function outcome(c) {
    if (c.st === 'P') return 'Paid ' + F.rm(c.amt);
    if (c.st === 'R') return 'Rejected';
    if (c.st === 'I') return 'Under investigation';
    return 'Estimate ' + F.rm(c.est);
  }

  function story(c) { return { text: sentence(c), outcome: outcome(c), claim: c }; }

  // Claims reported in the last n months (open and recently closed), newest and biggest first
  function recentClaims(state, months) {
    const from = state.t - (months || 1);
    const all = state.claims.open.concat(state.claims.closed).filter(c => c.rep >= from && c.rep < state.t);
    return all.sort((a, b) => b.rep - a.rep || b.amt - a.amt);
  }

  // A few stories worth telling: the biggest claims plus a couple of ordinary ones
  function highlights(state, n, months) {
    const list = recentClaims(state, months || 1);
    if (!list.length) return [];
    // mix of products: the biggest claim of each product first, then the next biggest, ...
    const byP = {};
    list.slice().sort((a, b) => b.amt - a.amt).forEach(c => (byP[c.p] = byP[c.p] || []).push(c));
    const keys = Object.keys(byP).sort((a, b) => byP[b][0].amt - byP[a][0].amt), picks = [];
    for (let round = 0; picks.length < n && keys.some(k => byP[k][round]); round++) keys.forEach(k => { if (picks.length < n && byP[k][round]) picks.push(byP[k][round]); });
    return picks.map(story);
  }

  IT.ui = IT.ui || {}; IT.ui.screens = IT.ui.screens || {};
  IT.ui.stories = { story, sentence, recentClaims, highlights };
})(globalThis.IT = globalThis.IT || {});
