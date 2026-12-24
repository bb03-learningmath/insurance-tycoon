/* =====================================================================
   COMPANY SCREENS - Licences, Reinsurance, Inbox, Glossary, Save & load
   ===================================================================== */
(function (IT) {
  'use strict';
  const F = IT.fmt, P = IT.products;

  /* ---------------- Licences ---------------- */
  IT.ui.screens.licences = {
    title: 'Licences',
    subtitle: () => 'To sell a product you need the company level, a one-off licence fee, and enough capital to satisfy the regulator.',
    render(app) {
      const st = app.state, cap = IT.reserves.capital(st);
      const cards = P.list().slice().sort((a, b) => a.level - b.level).map(p => {
        const on = P.isUnlocked(st, p.key), chk = IT.progression.canUnlock(st, p.key);
        const status = on ? 'licensed' : st.level >= p.level ? 'available' : 'locked';
        return `<article class="card licence ${status}">
          <div class="lic-head"><span class="lic-level">L${p.level}</span>${IT.ui.famIcon(IT.ui.famOf(p.key), 24)}<h2>${F.esc(p.name)}</h2>
            <span class="chip ${status === 'licensed' ? 'good' : status === 'available' ? 'info' : ''}">${{ licensed: 'Licensed', available: 'Available', locked: 'Locked' }[status]}</span></div>
          <div class="small">${IT.ui.more(F.esc(IT.learn.PRODUCT_TIPS[p.key]))}</div>
          ${on ? `<p class="muted small">Selling since ${F.month(p.key === 'car' ? 0 : st.products[p.key].unlockedAt)} &middot; ${F.num(P.productPolicies(st, p.key))} customers</p>` : `
          <ul class="checklist small">
            <li class="${st.level >= p.level ? 'done' : ''}">Company level ${p.level}</li>
            ${p.needs ? `<li class="${IT.districts.canSell(st, p.key) ? 'done' : ''}">A branch in ${F.esc(IT.districts.needsText(p))}</li>` : ''}
            ${p.needsProduct ? `<li class="${p.needsProduct.some(k => P.isUnlocked(st, k)) ? 'done' : ''}">Sold alongside ${F.esc(p.needsProduct.map(k => IT.products.get(k).name).join(' or '))}</li>` : ''}
            <li class="${st.cash >= IT.progression.licenceFee(st, p) ? 'done' : ''}">Licence fee ${F.rm(IT.progression.licenceFee(st, p))}${st.voucher ? ' <span class="muted">(with your ' + Math.round(st.voucher * 100) + '% voucher)</span>' : ''}</li>
            <li class="${cap - IT.progression.licenceFee(st, p) >= p.minCapital ? 'done' : ''}">Capital after fee at least ${F.rm(p.minCapital)} <span class="muted">(you: ${F.rm(cap - IT.progression.licenceFee(st, p))})</span></li>
          </ul>
          ${chk.ok ? `<button class="btn primary" data-action="buy" data-key="${p.key}">Buy licence for ${F.rm(IT.progression.licenceFee(st, p))}</button>` : st.level >= p.level ? `<p class="muted small">${chk.reasons.map(F.esc).join('. ')}</p>` : ''}`}
        </article>`;
      });
      // reinsurance sits in the ladder between the products
      const riL = IT.CONFIG.reinsurance.unlockLevel;
      const ri = `<article class="card licence ${IT.reinsurance.isAvailable(st) ? 'licensed' : 'locked'}"><div class="lic-head"><span class="lic-level">L${riL}</span><h2>Reinsurance</h2>
        <span class="chip ${IT.reinsurance.isAvailable(st) ? 'good' : ''}">${!IT.reinsurance.isAvailable(st) ? 'Locked' : st.reinsurance !== 'none' ? 'In use' : 'Available'}</span></div>
        <p class="small">${F.esc(IT.learn.GLOSSARY.reinsurance.detail)}</p>${IT.reinsurance.isAvailable(st) ? (st.reinsurance !== 'none' ? `<p class="muted small">Current: ${F.esc((IT.CONFIG.reinsurance.options.find(o => o.id === st.reinsurance) || {}).name || '')}</p><button class="btn small" data-action="go" data-screen="reinsurance">Change cover</button>` : '<button class="btn small" data-action="go" data-screen="reinsurance">Set up reinsurance</button>') : ''}</article>`;
      cards.splice(P.list().filter(p => p.level < riL).length, 0, ri);
      // districts: one permit per permit level; open them here or on the map
      const pm = IT.districts.permits(st), nx = IT.districts.nextPermitLevel(st);
      const rows = IT.districts.list().filter(d => !d.open).map(d => {
        const on = IT.districts.isOpen(st, d.key), chk = IT.districts.canOpen(st, d.key);
        return `<tr><th scope="row">${F.esc(d.name)}</th><td>${on ? '<span class="chip good">Open</span> <span class="muted small">since ' + F.month(st.districts[d.key].at) + '</span>' : chk.ok ? '<span class="chip info">Can open</span>' : '<span class="muted small">' + F.esc(chk.reasons[0]) + '</span>'}</td>
          <td>${F.esc(IT.ui.floodRiskText(d))}</td><td class="num">${F.rm(d.fee)}</td><td class="num">${F.rm(d.capitalAdd)}</td>
          <td>${on ? '' : chk.ok ? `<button class="btn small primary" data-action="lic-open-district" data-k="${d.key}">Open for ${F.rm(d.fee)}</button>` : ''}</td></tr>`;
      }).join('');
      const districts = `<section class="card district-card"><h2>Districts of Johor</h2>
        <p>You start in Johor Bahru and Kulai. Each district permit lets you open a branch office in one more district: more customers, but its own flood risk.
        <b>${pm.free} permit${pm.free === 1 ? '' : 's'} free</b>${nx ? `; the next comes at level ${nx}` : ''}. <button class="btn small ghost" data-action="go" data-screen="map">See them on the map</button></p>
        <table class="table compact"><thead><tr><th scope="col">District</th><th scope="col">Status</th><th scope="col">Flood risk</th><th scope="col" class="num">Office fee</th><th scope="col" class="num">Extra capital needed</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>${rows}</tbody></table></section>`;
      // office and badges earned on the ladder
      const L = IT.CONFIG.ladder, ch = IT.ladder.chapterOf(st.level);
      const badges = (st.badges || []).map(i => `<li class="badge-chip">${F.esc(L.badges[i])}</li>`).join('');
      const company = `<section class="card company-card"><h2>Your company</h2>
        <p>Level <b>${st.level}</b> of ${IT.ladder.max()}, chapter ${ch.n}: <b>${F.esc(ch.name)}</b>.</p>
        <p>Office: <b>${F.esc(IT.ladder.officeName(st))}</b>${st.office ? ` <span class="muted small">(${st.office} upgrade${st.office > 1 ? 's' : ''}: claims team +${Math.round(st.office * L.officeCapacityStep * 100)}%)</span>` : ''}</p>
        ${badges ? `<h3 class="small-h">Badges (${st.badges.length})</h3><ul class="badge-list">${badges}</ul>` : '<p class="muted small">Badges come with some levels.</p>'}</section>`;
      return `${company}<div class="licence-grid">${cards.join('')}</div>${districts}`;
    },
    actions: {
      buy(app, el) {
        const key = el.dataset.key, p = P.get(key);
        IT.ui.spendCheck(app, { cost: IT.progression.licenceFee(app.state, p), title: 'Buy the ' + p.name + ' licence?', yes: 'Yes, buy the licence', permanent: 'A licence cannot be sold back.' }, () => {
          const res = IT.game.buyLicence(app.state, key);
          if (res.ok) { app.queue.push({ type: 'unlock', key }); app.render(); app.flush(); }
          else app.toast(res.reasons.join('. '), 'bad');
        });
      },
      'lic-open-district'(app, el) {
        IT.ui.districtCheck(app, el.dataset.k);
      }
    }
  };

  /* ---------------- Reinsurance ---------------- */
  IT.ui.screens.reinsurance = {
    title: 'Reinsurance',
    subtitle: () => IT.learn.GLOSSARY.reinsurance.analogy,
    render(app) {
      const st = app.state;
      if (!IT.reinsurance.isAvailable(st)) return `<section class="card"><p>Reinsurance becomes available at <b>level ${IT.CONFIG.reinsurance.unlockLevel}</b>. Until then, every large claim and every flood comes straight out of your own capital.</p></section>`;
      const prem = IT.reserves.premium12(st);
      const opts = IT.CONFIG.reinsurance.options.map(o0 => { const o = IT.reinsurance.grownOf(st, o0); return `<article class="card ri-option ${st.reinsurance === o.id ? 'selected' : ''}">
        <h2>${F.esc(o.name)}</h2>
        ${o.id === 'none' ? '<p>Keep all premium, carry all risk yourself.</p>' : `
        <ul class="plain small">
          <li>Each claim: reinsurer pays <b>${F.pct(o.share)}</b> of the part above <b>${F.rm(o.retention)}</b> (up to ${F.rm(o.limit)})</li>
          <li>Disasters: pays ${F.pct(o.share)} of one event's total above <b>${F.rm(o.catRetention)}</b> (up to ${F.rm(o.catLimit)})</li>
          <li>Cost now: about <b>${F.rm(IT.reinsurance.costFor(st, o) * 12)}</b> a year (${F.pct(prem > 0 ? IT.reinsurance.costFor(st, o) * 12 / prem : 0, 1)} of premium)</li></ul>`}
        ${st.reinsurance === o.id ? '<span class="chip good">Current</span>' : IT.reinsurance.optionAvailable(st, o.id) ? `<button class="btn" data-action="ri" data-id="${o.id}">Choose</button>` : `<span class="chip">From level ${o.level}</span>`}
      </article>`; }).join('');
      const grownNote = st.reRetention && st.reRetention > 250000 ? `<p class="callout">Your company is big enough to keep the first <b>${F.rm(st.reRetention)}</b> of each claim itself, so cover costs less than it did when you were small. Real insurers raise their retention as their capital grows. It is reviewed every quarter.</p>` : '';
      const recov = st.history.months.slice(-12).reduce((a, m) => a + m.recovered, 0), cost = st.history.months.slice(-12).reduce((a, m) => a + m.reCost, 0);
      const idx = st.reIndex || 1;
      const cycle = `<section class="card"><h2>Disaster cover prices ${idx > 1.005 ? `are ${F.pct(idx - 1)} above normal` : 'are normal'}</h2>
        <p>${F.esc(IT.learn.GLOSSARY.hardMarket.analogy)} The price has two parts. Cover for single big claims costs what the reinsurer expects to pay back on your products, plus ${F.pct(IT.CONFIG.reinsurance.margin - 1)}: factories and liability cost far more to reinsure than motorcycles, and the bill grows as you sell them. Disaster cover is a share of premium. After a year with a flood, reinsurers raise the disaster price by about ${F.pct(IT.CONFIG.reinsuranceCycle.hikeAfterFloodYear)}; in quiet years they ease back by ${F.pct(IT.CONFIG.reinsuranceCycle.easePerQuietYear)} a year.
        Floods are also getting a little more likely every year (climate change, ${F.pct(IT.CONFIG.climate.floodProbGrowthPerYear)} a year in this game), so cover tends to get dearer over time.</p></section>`;
      return `${grownNote}<div class="ri-grid">${opts}</div>${cycle}<section class="card"><h2>Last 12 months</h2><p>You paid reinsurers <b>${F.rm(cost)}</b> and they paid back <b>${F.rm(recov)}</b> on claims settled.
        Like any insurance, in most years you pay more than you get back. It is there for the bad year.</p></section>`;
    },
    actions: { ri(app, el) { IT.game.setReinsurance(app.state, el.dataset.id); app.toast('Reinsurance updated'); app.render(); } }
  };

  /* ---------------- Inbox ---------------- */
  IT.ui.screens.inbox = {
    title: 'Inbox',
    subtitle: () => 'Letters from the regulator, decisions, licences and news clippings. Click a line to open it.',
    FILTERS: [['all', 'All'], ['letter', 'Regulator'], ['decision', 'Decisions'], ['unlock', 'Licences and branches'], ['clips', 'News clippings']],
    render(app) {
      const st = app.state;
      const v = app.view.inbox || (app.view.inbox = { f: 'all', limit: 40 });
      const kindOf = m => (m.kind === 'letter' || m.kind === 'decision' || m.kind === 'unlock') ? m.kind : 'other';
      const all = st.inbox.slice().sort((a, b) => a.t - b.t).reverse();   // January's board letter is written in December
      const clips = IT.ui.news.clippings(st);
      const count = k => k === 'all' ? all.length : k === 'clips' ? clips.length : all.filter(m => kindOf(m) === k).length;
      const list = all.filter(m => v.f === 'all' || kindOf(m) === v.f);
      const shown = list.slice(0, v.limit);
      const newestLetter = all.find(m => m.kind === 'letter');
      const LABEL = { letter: 'Regulator', decision: 'Decision', unlock: 'Licence', other: 'News' };
      let year = null;
      const rows = shown.map(m => {
        const body = m.kind === 'letter' ? `<div class="letter ${m.level} small-letter"><div class="letterhead"><b>${F.esc(m.from)}</b></div><p>${F.esc(m.body)}</p></div>`
          : m.kind === 'unlock' ? `<p>${F.esc(m.district ? IT.districts.get(m.district).character + ' ' + IT.learn.TIPS.district.text : IT.learn.PRODUCT_TIPS[m.product])}</p>`
          : m.kind === 'welcome' ? `<p>${F.esc(IT.learn.TIPS.welcome.text)}</p>`
          : m.goals ? `<p>${F.esc(m.body || '')}</p><ul class="plain board-goals-letter">${m.goals.map(g => `<li>${F.esc(g)}</li>`).join('')}</ul>` : `<p>${F.esc(m.body || '')}</p>`;
        const y = F.month(m.t).slice(-4);
        const head = y !== year ? `<h2 class="inbox-year">${y}</h2>` : ''; year = y;
        const open = (m.kind === 'letter' && !m.read) || m === newestLetter || m === all[0];
        return `${head}<details class="inbox-row k-${kindOf(m)}" ${open ? 'open' : ''}><summary>
            <span class="inbox-date">${F.month(m.t).slice(0, 3)}</span><span class="chip inbox-kind k-${kindOf(m)}">${LABEL[kindOf(m)]}</span>
            <span class="inbox-title">${!m.read ? '<span class="dot-new" aria-label="new"></span>' : ''}${F.esc(m.title)}</span></summary>
            <div class="inbox-body">${body}</div></details>`;
      }).join('');
      st.inbox.forEach(m => { m.read = true; });
      const tabs = `<div class="tabs" role="tablist">${this.FILTERS.map(([k, l]) => `<button class="tab ${v.f === k ? 'active' : ''}" role="tab" aria-selected="${v.f === k}" data-action="inbox-filter" data-f="${k}">${l} <span class="muted small">${count(k)}</span></button>`).join('')}</div>`;
      const more = list.length > shown.length ? `<button class="btn" data-action="inbox-more">Show older (${list.length - shown.length} more)</button>` : '';
      if (v.f === 'clips') return `<section class="card">${tabs}${clips.length ? `<p class="muted small">The big stories of recent months, cut out of the paper. Older ones drop off after a while.</p><div class="clip-grid">${clips.map(n => { const a = IT.ui.news.artFor(n);
          return `<figure class="clip ${n.kind}"><img src="${IT.ui.comics.url(a)}" alt="${F.esc(IT.ui.comics.alt(a))}" width="240" height="120"><figcaption><span class="muted small">${F.month(n.t)}</span> ${F.esc(n.text)}</figcaption></figure>`; }).join('')}</div>` : IT.ui.empty('No big stories yet. When a shock or a big win makes the news, its cartoon is kept here.', 'paper')}</section>`;
      return all.length ? `<section class="card">${tabs}<div class="inbox-list">${rows || IT.ui.empty('Nothing here yet.', 'mail')}</div>${more}</section>` : IT.ui.empty('Nothing yet. Letters, decisions and licences will arrive here.', 'mail');
    },
    actions: {
      'inbox-filter'(app, el) { app.view.inbox.f = el.dataset.f; app.view.inbox.limit = 40; app.render(); },
      'inbox-more'(app) { app.view.inbox.limit += 40; app.render(); }
    }
  };

  /* ---------------- Glossary ---------------- */
  IT.ui.screens.learn = {
    title: 'Glossary',
    subtitle: () => 'Plain-language explanations. Each starts with a simple picture, then the detail.',
    render() {
      const G = IT.learn.GLOSSARY;
      return '<div class="glossary">' + Object.keys(G).map(k => `<article class="card"><h2>${F.esc(G[k].term)}</h2><p class="analogy">${F.esc(G[k].analogy)}</p><p>${F.esc(G[k].detail)}</p></article>`).join('') + '</div>'
        + '<p class="muted small">All numbers in this game are invented for learning. They are not real market data.</p>'
        + '<section class="card credits"><h2>Map data</h2><p class="small">District and state boundaries: <b>Department of Statistics Malaysia (DOSM)</b> open data, simplified. '
        + 'Singapore, the Indonesian islands and the main roads: <b>Natural Earth</b> (public domain). The companies, people and numbers in the game are made up.</p></section>';
    }
  };

  /* ---------------- Save & load ---------------- */
  IT.ui.screens.saves = {
    title: 'Save & load',
    subtitle: () => 'The game saves itself in this browser after every month and when you close it, and keeps a copy of each of the last 8 quarters. A backup is a copy you keep yourself, to be safe or to move to another device.',
    render(app) {
      const st = app.state, slots = IT.save.listSlots();
      const rows = slots.map(s => `<tr><td>${F.esc(s.slot === 'manual' ? 'Manual save' : s.slot === 'previous' ? 'Before the last switch: ' + s.company : s.label || s.slot)}</td><td>${F.month(s.month || 0)}</td><td class="muted small">${F.esc(new Date(s.savedAt).toLocaleString())}</td>
        <td>${s.dev ? '<span class="chip dev">DEV</span>' : ''}</td><td><button class="btn small" data-action="load-slot" data-slot="${s.slot}">Load</button></td></tr>`).join('');
      return `<div class="grid-2">
        <div>
        <section class="card"><h2>This game</h2>
          <p>${F.esc(st.meta.companyName)} &middot; ${F.month(st.t)} &middot; level ${st.level}${st.meta.dev ? ' &middot; <span class="chip dev">DEV RUN</span>' : ''}</p>
          <div class="btn-row"><button class="btn" data-action="save-manual">Save to manual slot</button><button class="btn" data-action="new-game">New company</button></div>
        </section>
        ${IT.ui.backup.card(app)}
        </div>
        <section class="card"><h2>Saved in this browser</h2><div class="table-scroll"><table class="table compact"><tbody>${rows || '<tr><td class="muted">No saves yet.</td></tr>'}</tbody></table></div></section>
      </div>`;
    },
    actions: {
      'save-manual'(app) { IT.save.saveSlot(app.state, 'manual') ? app.toast('Saved') : app.toast('This browser has no room to save. Make a backup instead.', 'bad'); app.render(); },
      download(app) { IT.ui.backup.saveFile(app); },
      'load-slot'(app, el) { try { app.loadState(IT.save.loadSlot(el.dataset.slot)); } catch (e) { app.toast('Could not load: ' + e.message, 'bad'); } },
      'new-game'(app) { app.showStart(); }
    }
  };
})(globalThis.IT = globalThis.IT || {});
