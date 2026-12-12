/* Sushi Solver for Teta: all logic runs in the browser, no server needed. */
(function () {
  "use strict";

  const DATA = window.SUSHI_DATA;
  const FILLS = ["S", "G", "T", "P", "C", "O", "V"];
  const SEAFOOD = ["S", "G", "T", "P", "C", "O"];
  const STYLES = ["n", "m", "a"];
  const HUNGER = [6, 10, 14, 20];
  const NODE_LIMIT = 12000;
  const STORE_KEY = "sushiSolver.v1";

  const DIETS = {
    all:    { fill: FILLS, sty: STYLES },
    veg:    { fill: ["V"], sty: STYLES },
    noraw:  { fill: ["G", "P", "C", "V"], sty: STYLES },
    salmon: { fill: ["S", "G"], sty: STYLES },
  };

  /* ---------- Texts ---------- */
  const T = {
    fi: {
      tagline: "Kuinka paljon sushia pitää tilata, ja mistä? Tämä laskee sen.",
      peopleTitle: "Ketkä syövät?",
      addPerson: "+ Lisää henkilö",
      person: "Henkilö",
      hunger: "Nälkä",
      pcs: "kpl",
      hungerPresets: ["Pieni nälkä", "Normaali", "Nälkäinen", "Tosi nälkäinen"],
      diet: "Mitä syö",
      diets: { all: "Syö kaikkea", veg: "Kasvissyöjä", noraw: "Ei raakaa kalaa", salmon: "Vain lohta", custom: "Oma valinta" },
      fills: { S: "Raaka lohi", G: "Liekitetty lohi", T: "Tonnikala", P: "Katkarapu", C: "Rapu / surimi", O: "Muut merenelävät", V: "Kasvis" },
      fillsShort: { S: "raaka lohi", G: "liekitetty lohi", T: "tonnikala", P: "katkarapu", C: "rapu/surimi", O: "muu kala", V: "kasvis", X: "sekalainen" },
      styles: { n: "Nigiri", m: "Maki", a: "Sashimi" },
      stylesShort: { n: "nigiri", m: "maki", a: "sashimi" },
      noShell: "Ei äyriäisiä",
      noDairy: "Ei tuorejuustoa",
      dup: "Kopioi henkilö",
      del: "Poista",
      peopleSummary: "{n} syöjää · {p} kpl",
      whereTitle: "Mistä ja miten?",
      whereNote: "Kaikki ravintolat toimittavat Lauttasaareen Woltin kautta (menut kerätty 12.12.2026).",
      maxEta: "Toimitusaika enintään",
      etaAny: "Ei väliä",
      minRating: "Wolt-arvio vähintään",
      ratingAny: "Kaikki",
      buffer: "Varmuusvara",
      bufferHelp: "Tilataan vähän enemmän kuin nälkä-arvio, ettei kukaan jää nälkäiseksi. Esim. 10 kpl + {b} % = {n} kpl.",
      bufferHelp0: "Tilataan tasan nälkä-arvion verran, ei ylimääräistä.",
      modeTitle: "Tilaustapa",
      modeShared: "Yhteinen tarjotin",
      modeSharedHelp: "Kaikki syövät samoista seteistä. Yleensä edullisin.",
      modeOwn: "Jokaiselle omat",
      modeOwnHelp: "Jokainen saa omat settinsä ja maksaa omansa. Ei jakamista.",
      orderAll: "Koko tilaus (näin tilaat Woltista)",
      ownWho: "Kenen setit",
      fees: "Toimitusmaksu ja muut kulut (€)",
      variety: "Vaihtelua: enintään 2 kpl samaa tuotetta",
      restaurantsTitle: "Ravintolat",
      restCount: "({a}/{b} valittu)",
      solve: "Laske paras tilaus 🐟",
      solving: "Lasketaan…",
      noPeople: "Lisää ainakin yksi syöjä.",
      nobodyEats: "{name} ei syö mitään: valitse ainakin yksi täyte ja yksi tyyli.",
      noRestaurants: "Yksikään ravintola ei täytä rajauksia (toimitusaika, arvio, valinnat).",
      intro: "{n} ravintolaa pystyy ruokkimaan kaikki. Halvin ensin:",
      noneFeasible: "Mikään ravintola ei pystynyt täyttämään kaikkien toiveita. Kokeile löysentää rajauksia.",
      failed: "Ei sopinut kaikille: {list}",
      best: "Halvin",
      pieces: "{got} kpl (tarve {need})",
      perPerson: "{x} € / hlö",
      order: "Tilaus",
      who: "Kuka syö ja maksaa mitä",
      total: "Yhteensä",
      feesLine: "Toimitus ja kulut",
      extraNote: "Tilauksessa on {n} ylimääräistä palaa: niiden hinta on jaettu syöjien kesken.",
      openWolt: "Avaa Woltissa",
      copy: "Kopioi tilauslista",
      copied: "Kopioitu leikepöydälle!",
      minutes: "min",
      footer1: "Menut ja hinnat kerätty Woltista 12.12.2026, joten ne voivat muuttua. Tarkista lopullinen tilaus Woltista.",
      footer2: "Allergiat ja ainesosat: varmista aina ravintolalta. Jos sarjan sisältöä ei ollut kerrottu, se näkyy \"sekalaisena\" ja annetaan vain kaikkea syöville.",
    },
    en: {
      tagline: "How much sushi should we order, and from where? This works it out.",
      peopleTitle: "Who's eating?",
      addPerson: "+ Add person",
      person: "Person",
      hunger: "Hunger",
      pcs: "pcs",
      hungerPresets: ["Peckish", "Normal", "Hungry", "Starving"],
      diet: "Eats",
      diets: { all: "Eats everything", veg: "Vegetarian", noraw: "No raw fish", salmon: "Salmon only", custom: "Custom" },
      fills: { S: "Raw salmon", G: "Seared salmon", T: "Tuna", P: "Shrimp", C: "Crab / surimi", O: "Other seafood", V: "Veggie" },
      fillsShort: { S: "raw salmon", G: "seared salmon", T: "tuna", P: "shrimp", C: "crab/surimi", O: "other fish", V: "veggie", X: "mixed" },
      styles: { n: "Nigiri", m: "Maki", a: "Sashimi" },
      stylesShort: { n: "nigiri", m: "maki", a: "sashimi" },
      noShell: "No shellfish",
      noDairy: "No cream cheese",
      dup: "Duplicate person",
      del: "Remove",
      peopleSummary: "{n} eaters · {p} pcs",
      whereTitle: "Where & how?",
      whereNote: "All restaurants deliver to Lauttasaari via Wolt (menus collected 12 Dec 2026).",
      maxEta: "Max delivery time",
      etaAny: "Any",
      minRating: "Min. Wolt rating",
      ratingAny: "All",
      buffer: "Extra just in case",
      bufferHelp: "Order a bit more than the hunger estimate so nobody stays hungry. E.g. 10 pcs + {b} % = {n} pcs.",
      bufferHelp0: "Order exactly the hunger estimate, nothing extra.",
      modeTitle: "How to order",
      modeShared: "Shared platter",
      modeSharedHelp: "Everyone eats from the same sets. Usually the cheapest.",
      modeOwn: "Everyone their own",
      modeOwnHelp: "Each person gets their own sets and pays for them. No sharing.",
      orderAll: "Whole order (what to put in Wolt)",
      ownWho: "Whose sets",
      fees: "Delivery & other fees (€)",
      variety: "Variety: max 2 of the same item",
      restaurantsTitle: "Restaurants",
      restCount: "({a}/{b} selected)",
      solve: "Find the best order 🐟",
      solving: "Solving…",
      noPeople: "Add at least one eater.",
      nobodyEats: "{name} eats nothing: pick at least one filling and one style.",
      noRestaurants: "No restaurant matches the filters (delivery time, rating, selection).",
      intro: "{n} restaurants can feed everyone. Cheapest first:",
      noneFeasible: "No restaurant could match everyone's wishes. Try loosening the filters.",
      failed: "Couldn't fit everyone: {list}",
      best: "Cheapest",
      pieces: "{got} pcs (need {need})",
      perPerson: "€{x} / person",
      order: "Order",
      who: "Who eats and pays what",
      total: "Total",
      feesLine: "Delivery & fees",
      extraNote: "The order has {n} extra pieces: their cost is shared between the eaters.",
      openWolt: "Open in Wolt",
      copy: "Copy order list",
      copied: "Copied to clipboard!",
      minutes: "min",
      footer1: "Menus and prices collected from Wolt on 12 Dec 2026 and may change. Check the final order in Wolt.",
      footer2: "Allergies and ingredients: always confirm with the restaurant. Where a set's contents weren't listed, those pieces count as \"mixed\" and only go to people who eat everything.",
    },
    sv: {
      tagline: "Hur mycket sushi ska vi beställa, och varifrån? Den här räknar ut det.",
      peopleTitle: "Vilka äter?",
      addPerson: "+ Lägg till person",
      person: "Person",
      hunger: "Hunger",
      pcs: "st",
      hungerPresets: ["Lite sugen", "Normal", "Hungrig", "Jättehungrig"],
      diet: "Äter",
      diets: { all: "Äter allt", veg: "Vegetarian", noraw: "Ingen rå fisk", salmon: "Bara lax", custom: "Eget val" },
      fills: { S: "Rå lax", G: "Flamberad lax", T: "Tonfisk", P: "Räkor", C: "Krabba / surimi", O: "Annan fisk & skaldjur", V: "Vegetariskt" },
      fillsShort: { S: "rå lax", G: "flamberad lax", T: "tonfisk", P: "räka", C: "krabba/surimi", O: "annan fisk", V: "vegetarisk", X: "blandad" },
      styles: { n: "Nigiri", m: "Maki", a: "Sashimi" },
      stylesShort: { n: "nigiri", m: "maki", a: "sashimi" },
      noShell: "Inga skaldjur",
      noDairy: "Ingen färskost",
      dup: "Kopiera person",
      del: "Ta bort",
      peopleSummary: "{n} personer · {p} st",
      whereTitle: "Var och hur?",
      whereNote: "Alla restauranger levererar till Drumsö via Wolt (menyerna insamlade 12.12.2026).",
      maxEta: "Leveranstid högst",
      etaAny: "Spelar ingen roll",
      minRating: "Wolt-betyg minst",
      ratingAny: "Alla",
      buffer: "Lite extra för säkerhets skull",
      bufferHelp: "Beställ lite mer än hungeruppskattningen så att ingen blir hungrig. T.ex. 10 st + {b} % = {n} st.",
      bufferHelp0: "Beställ exakt enligt hungeruppskattningen, inget extra.",
      modeTitle: "Hur beställer ni?",
      modeShared: "Gemensamt fat",
      modeSharedHelp: "Alla äter från samma set. Oftast billigast.",
      modeOwn: "Var och en sitt eget",
      modeOwnHelp: "Var och en får sina egna set och betalar själv. Ingen delning.",
      orderAll: "Hela beställningen (det här lägger du in i Wolt)",
      ownWho: "Vems set",
      fees: "Leveransavgift och andra kostnader (€)",
      variety: "Variation: högst 2 st av samma produkt",
      restaurantsTitle: "Restauranger",
      restCount: "({a}/{b} valda)",
      solve: "Hitta bästa beställningen 🐟",
      solving: "Räknar…",
      noPeople: "Lägg till minst en person.",
      nobodyEats: "{name} äter ingenting: välj minst en fyllning och en stil.",
      noRestaurants: "Ingen restaurang matchar filtren (leveranstid, betyg, urval).",
      intro: "{n} restauranger kan mätta alla. Billigast först:",
      noneFeasible: "Ingen restaurang kunde uppfylla allas önskemål. Prova att lätta på filtren.",
      failed: "Passade inte alla: {list}",
      best: "Billigast",
      pieces: "{got} st (behov {need})",
      perPerson: "{x} € / person",
      order: "Beställning",
      who: "Vem äter och betalar vad",
      total: "Totalt",
      feesLine: "Leverans och avgifter",
      extraNote: "Extra bitar i beställningen: {n} st. Kostnaden för dem delas mellan alla.",
      openWolt: "Öppna i Wolt",
      copy: "Kopiera beställningslistan",
      copied: "Kopierat till urklipp!",
      minutes: "min",
      footer1: "Menyer och priser insamlade från Wolt 12.12.2026, så de kan ändras. Kontrollera den slutliga beställningen i Wolt.",
      footer2: "Allergier och ingredienser: kontrollera alltid med restaurangen. Om ett sets innehåll inte angavs räknas bitarna som \"blandade\" och går bara till dem som äter allt.",
    },
  };

  // Swedish names of the neighbourhoods
  const AREA_SV = {
    "Lauttasaari": "Drumsö", "Jätkäsaari": "Busholmen", "Ruoholahti": "Gräsviken",
    "Punavuori": "Rödbergen", "Töölö": "Tölö", "Kamppi": "Kampen", "Pasila": "Böle",
    "Tapiola, Espoo": "Hagalund, Esbo",
  };
  const areaName = (a) => (state.lang === "sv" && AREA_SV[a]) || a;

  /* ---------- State ---------- */
  let state = load() || defaultState();
  let uid = state.people.reduce((m, p) => Math.max(m, p.id), 0) + 1;

  function defaultState() {
    const nav = (navigator.language || "fi").toLowerCase();
    const lang = nav.startsWith("fi") ? "fi" : nav.startsWith("sv") ? "sv" : "en";
    return {
      lang,
      people: [newPerson(1, lang), newPerson(2, lang)],
      maxEta: 999, minRating: 0, buffer: 10, fees: 0, variety: true, mode: "shared", disabled: {},
    };
  }
  function newPerson(id, lang) {
    return {
      id, name: `${T[lang || state.lang].person} ${id}`, pcs: 10, diet: "all",
      fill: Object.fromEntries(FILLS.map((f) => [f, true])),
      sty: Object.fromEntries(STYLES.map((s) => [s, true])),
      noShell: false, noDairy: false,
    };
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  const t = (k) => T[state.lang][k];
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const eur = (x) => state.lang !== "en"
    ? x.toFixed(2).replace(".", ",") + " €"
    : "€" + x.toFixed(2);
  const $ = (sel, root) => (root || document).querySelector(sel);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* ---------- Menu parsing ---------- */
  const restaurants = DATA.restaurants.map((r) => ({
    ...r,
    etaMax: Number(String(r.eta).split("-").pop()),
    items: r.items.map(([name, price, comp]) => {
      const parts = comp.split(/\s+/).map((tok) => {
        const m = tok.match(/^([SGTPCVOX])([nma])(\d+)(d?)$/);
        return { f: m[1], s: m[2], q: Number(m[3]), d: m[4] === "d" };
      });
      return { name, price, parts, pcs: parts.reduce((a, p) => a + p.q, 0) };
    }),
  }));

  function accepts(p, f, s, d) {
    if (!p.sty[s]) return false;
    if (d && p.noDairy) return false;
    if (p.noShell && (f === "P" || f === "C" || f === "X")) return false;
    if (f === "X") return !p.noDairy && SEAFOOD.every((x) => p.fill[x]);
    return !!p.fill[f];
  }

  /* ---------- Max flow (Dinic) ---------- */
  function makeGraph(n) {
    return { n, head: new Array(n).fill(-1), to: [], cap: [], next: [] };
  }
  function addEdge(g, u, v, c) {
    g.to.push(v); g.cap.push(c); g.next.push(g.head[u]); g.head[u] = g.to.length - 1;
    g.to.push(u); g.cap.push(0); g.next.push(g.head[v]); g.head[v] = g.to.length - 1;
    return g.to.length - 2;
  }
  function dinic(g, s, tSink, capArr) {
    const cap = capArr; // residual capacities (mutated)
    const level = new Int32Array(g.n), it = new Int32Array(g.n);
    let total = 0;
    const bfs = () => {
      level.fill(-1); level[s] = 0;
      const q = [s];
      for (let qi = 0; qi < q.length; qi++) {
        const u = q[qi];
        for (let e = g.head[u]; e !== -1; e = g.next[e]) {
          if (cap[e] > 0 && level[g.to[e]] < 0) { level[g.to[e]] = level[u] + 1; q.push(g.to[e]); }
        }
      }
      return level[tSink] >= 0;
    };
    const dfs = (u, f) => {
      if (u === tSink) return f;
      for (; it[u] !== -1; it[u] = g.next[it[u]]) {
        const e = it[u], v = g.to[e];
        if (cap[e] > 0 && level[v] === level[u] + 1) {
          const d = dfs(v, Math.min(f, cap[e]));
          if (d > 0) { cap[e] -= d; cap[e ^ 1] += d; return d; }
        }
      }
      return 0;
    };
    while (bfs()) {
      for (let i = 0; i < g.n; i++) it[i] = g.head[i];
      let f;
      while ((f = dfs(s, Infinity)) > 0) total += f;
    }
    return total;
  }

  /* ---------- Solver: cheapest set of items that feeds everyone ---------- */
  // Each person gets a mix of the fillings they like: no single filling may be
  // more than 1/min(likes, 3) of their pieces (so "eats everything" is not all cucumber).
  function solveRestaurant(r, people, opts) {
    const demandOf = (p) => Math.ceil(p.pcs * (1 + opts.buffer / 100));
    // piece types present in this menu
    const typeKeys = [];
    const typeInfo = {};
    r.items.forEach((it) => it.parts.forEach((pt) => {
      const k = pt.f + pt.s + (pt.d ? "d" : "");
      if (!typeInfo[k]) { typeInfo[k] = pt; typeKeys.push(k); }
    }));
    const likesOf = (p) => FILLS.filter((f) => p.fill[f] && !(p.noShell && (f === "P" || f === "C"))).length;
    const capShare = (p) => 1 / Math.min(Math.max(likesOf(p), 1), 3);

    // group people with identical tastes into profiles
    const profMap = new Map();
    people.forEach((p) => {
      const sig = typeKeys.map((k) => (accepts(p, typeInfo[k].f, typeInfo[k].s, typeInfo[k].d) ? 1 : 0)).join("") + "|" + likesOf(p);
      if (!profMap.has(sig)) profMap.set(sig, { sig, persons: [], demand: 0, fillCap: {} });
      const pr = profMap.get(sig);
      const d = demandOf(p);
      pr.persons.push(p);
      pr.demand += d;
      const c = Math.ceil(d * capShare(p));
      [...FILLS, "X"].forEach((f) => { pr.fillCap[f] = (pr.fillCap[f] || 0) + c; });
    });
    const profiles = [...profMap.values()];
    if (profiles.some((pr) => !pr.sig.split("|")[0].includes("1"))) return null;

    const usable = typeKeys.filter((k, ti) => profiles.some((pr) => pr.sig[ti] === "1"));
    const totalDemand = profiles.reduce((a, pr) => a + pr.demand, 0);

    // flow network: src -> type -> (profile, filling) -> profile -> sink
    const S = 0, nT = usable.length;
    const pfIndex = new Map(); // "j|f" -> node
    let nextNode = 1 + nT;
    profiles.forEach((pr, j) => {
      [...new Set(usable.map((k) => typeInfo[k].f))].forEach((f) => { pfIndex.set(j + "|" + f, nextNode++); });
    });
    const profNode = profiles.map(() => nextNode++);
    const SINK = nextNode++;
    const g = makeGraph(nextNode);
    const srcEdge = usable.map((k, ti) => addEdge(g, S, 1 + ti, 0));
    const typeEdges = usable.map(() => []); // [ {e, j} ]
    usable.forEach((k, ti) => {
      const origTi = typeKeys.indexOf(k);
      profiles.forEach((pr, j) => {
        if (pr.sig[origTi] === "1") typeEdges[ti].push({ e: addEdge(g, 1 + ti, pfIndex.get(j + "|" + typeInfo[k].f), 1e9), j });
      });
    });
    profiles.forEach((pr, j) => {
      [...new Set(usable.map((k) => typeInfo[k].f))].forEach((f) => {
        addEdge(g, pfIndex.get(j + "|" + f), profNode[j], pr.fillCap[f]);
      });
      addEdge(g, profNode[j], SINK, pr.demand);
    });
    const baseCap = g.cap.slice();
    const runFlow = (supply) => {
      const cap = baseCap.slice();
      supply.forEach((s, ti) => { cap[srcEdge[ti]] = s; });
      const value = dinic(g, S, SINK, cap);
      return { value, cap };
    };
    const flowOf = (sup) => runFlow(sup).value;

    // candidate items with their useful-piece vectors
    let cands = r.items.map((it) => {
      const vec = new Array(usable.length).fill(0);
      it.parts.forEach((pt) => {
        const idx = usable.indexOf(pt.f + pt.s + (pt.d ? "d" : ""));
        if (idx >= 0) vec[idx] += pt.q;
      });
      const acc = vec.reduce((a, b) => a + b, 0);
      return { it, vec, acc, price: it.price, ppp: acc ? it.price / acc : Infinity };
    }).filter((c) => c.acc > 0);
    // drop items that are the same mix as a cheaper, not-bigger item
    const sigOf = (c) => c.vec.map((v) => v / c.it.pcs).join(",") + "|" + (c.acc / c.it.pcs);
    cands.sort((a, b) => a.ppp - b.ppp || a.it.pcs - b.it.pcs);
    const kept = [];
    cands.forEach((c) => {
      const s = sigOf(c);
      if (!kept.some((k) => sigOf(k) === s && k.ppp <= c.ppp + 1e-9 && k.it.pcs <= c.it.pcs)) kept.push(c);
    });
    cands = kept;
    if (!cands.length) return null;

    const cap = opts.variety ? 2 : Infinity;
    const zero = () => new Array(usable.length).fill(0);
    const addVec = (a, b, q) => a.map((x, i) => x + b[i] * q);

    // greedy start: best extra coverage per euro
    let qty = new Array(cands.length).fill(0), sup = zero(), cost = 0, f = 0;
    while (f < totalDemand) {
      let bestI = -1, bestScore = 0, bestF = f;
      cands.forEach((c, i) => {
        if (qty[i] >= cap) return;
        const nf = flowOf(addVec(sup, c.vec, 1));
        const score = (nf - f) / c.price;
        if (score > bestScore + 1e-12) { bestScore = score; bestI = i; bestF = nf; }
      });
      if (bestI < 0) return null; // nobody can be fed further
      qty[bestI]++; sup = addVec(sup, cands[bestI].vec, 1); cost += cands[bestI].price; f = bestF;
    }
    let best = { cost, qty: qty.slice(), pcs: qty.reduce((a, q, i) => a + q * cands[i].it.pcs, 0) };

    // branch & bound over item quantities (cheapest per useful piece first)
    let nodes = 0;
    const cur = new Array(cands.length).fill(0);
    function dfs(i, sup, cost) {
      if (++nodes > NODE_LIMIT) return;
      const deficit = totalDemand - flowOf(sup);
      if (deficit === 0) {
        const pcs = cur.reduce((a, q, k) => a + q * cands[k].it.pcs, 0);
        if (cost < best.cost - 1e-9 || (Math.abs(cost - best.cost) < 1e-9 && pcs < best.pcs)) {
          best = { cost, qty: cur.slice(), pcs };
        }
        return;
      }
      if (i >= cands.length) return;
      if (cost + deficit * cands[i].ppp >= best.cost - 1e-9) return;
      const c = cands[i];
      const maxQ = Math.min(cap, Math.ceil(deficit / c.acc));
      for (let q = maxQ; q >= 0; q--) {
        cur[i] = q;
        dfs(i + 1, q ? addVec(sup, c.vec, q) : sup, cost + q * c.price);
      }
      cur[i] = 0;
    }
    dfs(0, zero(), 0);

    // final assignment: how many pieces of each type each profile gets
    const finalSup = best.qty.reduce((s, q, i) => addVec(s, cands[i].vec, q), zero());
    const fin = runFlow(finalSup);
    const flowTP = usable.map((k, ti) => {
      const row = new Array(profiles.length).fill(0);
      typeEdges[ti].forEach(({ e, j }) => { row[j] += baseCap[e] - fin.cap[e]; });
      return row;
    });

    // average price per piece of each usable type
    const typeCost = zero(), typeCount = zero();
    best.qty.forEach((q, i) => {
      if (!q) return;
      const c = cands[i];
      c.vec.forEach((v, ti) => {
        typeCost[ti] += q * v * (c.price / c.it.pcs);
        typeCount[ti] += q * v;
      });
    });
    const avg = typeCost.map((x, i) => (typeCount[i] ? x / typeCount[i] : 0));

    // share each profile's pieces between its people: round-robin, respecting each person's mix limit
    const got = new Map(people.map((p) => [p.id, {}]));
    profiles.forEach((pr, pj) => {
      const need = new Map(pr.persons.map((p) => [p.id, demandOf(p)]));
      const capLeft = new Map(pr.persons.map((p) => {
        const c = Math.ceil(demandOf(p) * capShare(p));
        return [p.id, Object.fromEntries([...FILLS, "X"].map((f) => [f, c]))];
      }));
      let rot = 0;
      usable.forEach((k, ti) => {
        const fil = typeInfo[k].f;
        let a = flowTP[ti][pj];
        while (a > 0) {
          const n = pr.persons.length;
          let pick = null;
          for (let s = 0; s < n && !pick; s++) {
            const p = pr.persons[(rot + s) % n];
            if (need.get(p.id) > 0 && capLeft.get(p.id)[fil] > 0) { pick = p; rot = rot + s + 1; }
          }
          for (let s = 0; s < n && !pick; s++) {
            const p = pr.persons[(rot + s) % n];
            if (need.get(p.id) > 0) { pick = p; rot = rot + s + 1; }
          }
          if (!pick) break;
          need.set(pick.id, need.get(pick.id) - 1);
          capLeft.get(pick.id)[fil]--;
          const gg = got.get(pick.id);
          gg[k] = (gg[k] || 0) + 1;
          a--;
        }
      });
    });

    const order = best.qty.map((q, i) => ({ q, it: cands[i].it })).filter((o) => o.q > 0)
      .sort((a, b) => b.q * b.it.price - a.q * a.it.price);
    const food = best.cost;
    const totalPcs = order.reduce((a, o) => a + o.q * o.it.pcs, 0);
    let assignedCost = 0;
    const split = people.map((p) => {
      const gg = got.get(p.id);
      let c = 0;
      Object.entries(gg).forEach(([k, n]) => { c += n * avg[usable.indexOf(k)]; });
      assignedCost += c;
      return { p, got: gg, need: demandOf(p), cost: c, pcs: Object.values(gg).reduce((a, b) => a + b, 0) };
    });
    const extraCost = Math.max(0, food - assignedCost);
    const totalNeed = split.reduce((a, s) => a + s.need, 0);
    split.forEach((s) => {
      s.cost += extraCost * (s.need / totalNeed) + opts.fees / people.length;
      s.cost = Math.round(s.cost * 100) / 100;
    });
    const total = Math.round((food + opts.fees) * 100) / 100;
    const diff = Math.round((total - split.reduce((a, s) => a + s.cost, 0)) * 100) / 100;
    if (split.length) split[0].cost = Math.round((split[0].cost + diff) * 100) / 100;

    return {
      r, order, food, total, totalPcs, need: totalNeed, split,
      extra: totalPcs - split.reduce((a, s) => a + s.pcs, 0),
      exhaustive: nodes <= NODE_LIMIT,
    };
  }

  // "Everyone their own": solve each person separately at the same restaurant
  function solveOwn(r, people, opts) {
    const per = [];
    for (const p of people) {
      const res = solveRestaurant(r, [p], { ...opts, fees: 0 });
      if (!res) return null;
      per.push({ p, res });
    }
    const agg = new Map();
    per.forEach(({ res }) => res.order.forEach((o) => agg.set(o.it, (agg.get(o.it) || 0) + o.q)));
    const order = [...agg].map(([it, q]) => ({ q, it })).sort((a, b) => b.q * b.it.price - a.q * a.it.price);
    const food = per.reduce((a, x) => a + x.res.food, 0);
    const total = Math.round((food + opts.fees) * 100) / 100;
    const split = per.map(({ p, res }) => ({
      p, own: res.order, pcs: res.totalPcs, need: res.need,
      cost: Math.round((res.food + opts.fees / people.length) * 100) / 100,
    }));
    const diff = Math.round((total - split.reduce((a, s) => a + s.cost, 0)) * 100) / 100;
    split[0].cost = Math.round((split[0].cost + diff) * 100) / 100;
    return {
      r, order, food, total, own: true, split, extra: 0,
      totalPcs: split.reduce((a, s) => a + s.pcs, 0),
      need: split.reduce((a, s) => a + s.need, 0),
    };
  }

  /* ---------- Rendering ---------- */
  function applyStaticTexts() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((e) => {
      const v = t(e.dataset.i18n);
      if (typeof v === "string") e.textContent = v;
    });
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === state.lang));
  }

  function chip(label, on, onClick) {
    const b = el("button", "chip" + (on ? " on" : ""), label);
    b.type = "button";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.addEventListener("click", onClick);
    return b;
  }

  function detectDiet(p) {
    for (const [k, d] of Object.entries(DIETS)) {
      const fOk = FILLS.every((f) => !!p.fill[f] === d.fill.includes(f));
      const sOk = STYLES.every((s) => !!p.sty[s] === d.sty.includes(s));
      if (fOk && sOk) return k;
    }
    return "custom";
  }

  function renderPeople() {
    const box = $("#people");
    box.innerHTML = "";
    const tpl = $("#personTpl");
    state.people.forEach((p) => {
      const node = tpl.content.firstElementChild.cloneNode(true);
      node.querySelectorAll("[data-i18n]").forEach((e) => { e.textContent = t(e.dataset.i18n); });
      const name = $(".pname", node);
      name.value = p.name;
      name.addEventListener("input", () => { p.name = name.value; save(); clearResults(); });

      const dup = $(".dup", node), del = $(".del", node);
      dup.title = t("dup"); dup.setAttribute("aria-label", t("dup"));
      del.title = t("del"); del.setAttribute("aria-label", t("del"));
      dup.addEventListener("click", () => {
        const c = JSON.parse(JSON.stringify(p));
        c.id = uid++;
        c.name = `${t("person")} ${c.id}`;
        state.people.splice(state.people.indexOf(p) + 1, 0, c);
        update();
      });
      del.addEventListener("click", () => {
        state.people = state.people.filter((x) => x !== p);
        update();
      });
      del.hidden = state.people.length <= 1;

      // hunger
      $(".pcs", node).textContent = `${p.pcs} ${t("pcs")}`;
      const presets = $(".hunger-presets", node);
      HUNGER.forEach((n, i) => {
        presets.appendChild(chip(`${t("hungerPresets")[i]} · ${n}`, p.pcs === n, () => { p.pcs = n; update(); }));
      });
      const range = $(".pcsRange", node);
      range.value = p.pcs;
      range.addEventListener("input", () => {
        p.pcs = Number(range.value);
        $(".pcs", node).textContent = `${p.pcs} ${t("pcs")}`;
        presets.querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", HUNGER[i] === p.pcs));
        save(); renderSummary(); clearResults();
      });

      // diet
      const sel = $(".dietSel", node);
      Object.entries(t("diets")).forEach(([k, label]) => {
        const o = el("option", null, label);
        o.value = k;
        sel.appendChild(o);
      });
      sel.value = detectDiet(p);
      sel.addEventListener("change", () => {
        const d = DIETS[sel.value];
        if (!d) return;
        FILLS.forEach((f) => { p.fill[f] = d.fill.includes(f); });
        STYLES.forEach((s) => { p.sty[s] = d.sty.includes(s); });
        update();
      });
      const fills = $(".fillings", node);
      FILLS.forEach((f) => fills.appendChild(chip(t("fills")[f], p.fill[f], () => { p.fill[f] = !p.fill[f]; update(); })));
      const sty = $(".styles", node);
      STYLES.forEach((s) => sty.appendChild(chip(t("styles")[s], p.sty[s], () => { p.sty[s] = !p.sty[s]; update(); })));
      const al = $(".allergies", node);
      al.appendChild(chip("⚠ " + t("noShell"), p.noShell, () => { p.noShell = !p.noShell; update(); }));
      al.appendChild(chip("⚠ " + t("noDairy"), p.noDairy, () => { p.noDairy = !p.noDairy; update(); }));

      box.appendChild(node);
    });
    renderSummary();
  }

  function renderSummary() {
    const p = state.people.reduce((a, x) => a + x.pcs, 0);
    $("#peopleSummary").textContent = fmt(t("peopleSummary"), { n: state.people.length, p });
  }

  function renderOptions() {
    $("#maxEta").value = String(state.maxEta);
    $("#minRating").value = String(state.minRating);
    $("#buffer").value = state.buffer;
    renderBuffer();
    document.querySelectorAll('input[name="mode"]').forEach((r) => { r.checked = r.value === (state.mode || "shared"); });
    $("#fees").value = state.fees;
    $("#variety").checked = state.variety;
    const list = $("#restaurantList");
    list.innerHTML = "";
    restaurants.forEach((r) => {
      const lab = el("label");
      const cb = el("input");
      cb.type = "checkbox";
      cb.checked = !state.disabled[r.id];
      cb.addEventListener("change", () => {
        if (cb.checked) delete state.disabled[r.id]; else state.disabled[r.id] = true;
        save(); renderRestCount(); clearResults();
      });
      const txt = el("span");
      txt.appendChild(el("span", null, r.name));
      txt.appendChild(el("small", null, `${areaName(r.area)} · ★ ${r.rating} · ${r.eta} ${t("minutes")}`));
      lab.append(cb, txt);
      list.appendChild(lab);
    });
    renderRestCount();
  }
  function renderBuffer() {
    $("#bufferVal").textContent = `+${state.buffer} %`;
    $("#bufferHelp").textContent = state.buffer
      ? fmt(t("bufferHelp"), { b: state.buffer, n: Math.ceil(10 * (1 + state.buffer / 100)) })
      : t("bufferHelp0");
  }
  function renderRestCount() {
    const a = restaurants.filter((r) => !state.disabled[r.id]).length;
    $("#restCount").textContent = fmt(t("restCount"), { a, b: restaurants.length });
  }

  function clearResults() { $("#results").innerHTML = ""; }

  function update() { save(); renderPeople(); clearResults(); }

  function describeGot(g) {
    // "6 raw salmon nigiri, 4 veggie maki"
    const parts = Object.entries(g).sort((a, b) => b[1] - a[1]).map(([k, n]) => {
      const f = t("fillsShort")[k[0]], s = t("stylesShort")[k[1]];
      return `${n} ${f} ${s}`;
    });
    return parts.join(", ");
  }

  function renderResults(results, failed) {
    const box = $("#results");
    box.innerHTML = "";
    if (!results.length) {
      box.appendChild(el("div", "warn", t("noneFeasible")));
    } else {
      box.appendChild(el("p", "res-intro", fmt(t("intro"), { n: results.length })));
    }
    results.forEach((res, idx) => {
      const card = el("div", "res" + (idx === 0 ? " best open" : ""));
      const head = el("div", "res-head");
      const left = el("div");
      const h3 = el("h3", null, res.r.name);
      if (idx === 0) h3.appendChild(el("span", "badge", t("best")));
      left.appendChild(h3);
      left.appendChild(el("div", "meta", `${areaName(res.r.area)} · ★ ${res.r.rating} · ${res.r.eta} ${t("minutes")}`));
      left.appendChild(el("div", "meta", fmt(t("pieces"), { got: res.totalPcs, need: res.need })));
      const right = el("div", "price");
      right.appendChild(el("div", "total", eur(res.total)));
      right.appendChild(el("div", "pp", fmt(t("perPerson"), { x: (res.total / state.people.length).toFixed(2).replace(".", state.lang === "en" ? "." : ",") })));
      head.append(left, right);
      head.addEventListener("click", () => card.classList.toggle("open"));
      card.appendChild(head);

      const body = el("div", "res-body");
      body.appendChild(el("h4", null, res.own ? t("orderAll") : t("order")));
      const tbl = el("table");
      res.order.forEach((o) => {
        const tr = el("tr");
        tr.append(el("td", "q", `${o.q}×`), el("td", null, o.it.name), el("td", "r", eur(o.q * o.it.price)));
        tbl.appendChild(tr);
      });
      if (state.fees > 0) {
        const tr = el("tr");
        tr.append(el("td", "q", ""), el("td", null, t("feesLine")), el("td", "r", eur(state.fees)));
        tbl.appendChild(tr);
      }
      const sum = el("tr", "sum");
      sum.append(el("td", "q", ""), el("td", null, t("total")), el("td", "r", eur(res.total)));
      tbl.appendChild(sum);
      body.appendChild(tbl);

      body.appendChild(el("h4", null, res.own ? t("ownWho") : t("who")));
      const who = el("table", "who");
      res.split.forEach((s) => {
        const tr = el("tr");
        const name = el("td");
        name.appendChild(el("span", null, `${s.p.name || "?"} · ${s.pcs} ${t("pcs")}`));
        name.appendChild(el("small", null, s.own ? s.own.map((o) => `${o.q}× ${o.it.name}`).join(", ") : describeGot(s.got)));
        tr.append(name, el("td", "r", eur(s.cost)));
        who.appendChild(tr);
      });
      body.appendChild(who);
      if (res.extra > 0) body.appendChild(el("div", "note", fmt(t("extraNote"), { n: res.extra })));

      const actions = el("div", "res-actions");
      const a = el("a", "btn primary small", t("openWolt") + " ↗");
      a.href = res.r.url; a.target = "_blank"; a.rel = "noopener";
      const copy = el("button", "btn small", t("copy"));
      copy.type = "button";
      copy.addEventListener("click", () => copyText(orderText(res)));
      actions.append(a, copy);
      body.appendChild(actions);
      card.appendChild(body);
      box.appendChild(card);
    });
    if (failed.length) box.appendChild(el("p", "failed", fmt(t("failed"), { list: failed.join(", ") })));
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function orderText(res) {
    const lines = [`${res.r.name} (Wolt)`, res.r.url, ""];
    res.order.forEach((o) => lines.push(`${o.q} × ${o.it.name}  ${eur(o.q * o.it.price)}`));
    if (state.fees > 0) lines.push(`${t("feesLine")}  ${eur(state.fees)}`);
    lines.push(`${t("total")}: ${eur(res.total)}`, "", (res.own ? t("ownWho") : t("who")) + ":");
    res.split.forEach((s) => {
      lines.push(`- ${s.p.name}: ${s.pcs} ${t("pcs")}, ${eur(s.cost)}`);
      if (s.own) s.own.forEach((o) => lines.push(`    ${o.q} × ${o.it.name}`));
    });
    return lines.join("\n");
  }

  function copyText(text) {
    const done = () => toast(t("copied"));
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = el("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
    ta.remove();
  }
  function toast(msg) {
    let tEl = $(".toast");
    if (!tEl) { tEl = el("div", "toast"); document.body.appendChild(tEl); }
    tEl.textContent = msg;
    tEl.classList.add("show");
    setTimeout(() => tEl.classList.remove("show"), 1800);
  }

  /* ---------- Solve button ---------- */
  function runSolve() {
    const box = $("#results");
    if (!state.people.length) { box.innerHTML = ""; box.appendChild(el("div", "warn", t("noPeople"))); return; }
    const hungry = state.people.find((p) => !FILLS.some((f) => p.fill[f]) || !STYLES.some((s) => p.sty[s]));
    if (hungry) { box.innerHTML = ""; box.appendChild(el("div", "warn", fmt(t("nobodyEats"), { name: hungry.name }))); return; }
    const list = restaurants.filter((r) => !state.disabled[r.id] && r.etaMax <= state.maxEta && r.rating >= state.minRating);
    if (!list.length) { box.innerHTML = ""; box.appendChild(el("div", "warn", t("noRestaurants"))); return; }

    const btn = $("#solve");
    btn.disabled = true;
    btn.textContent = t("solving");
    const opts = { buffer: state.buffer, fees: Number(state.fees) || 0, variety: state.variety };
    const results = [], failed = [];
    let i = 0;
    (function next() {
      if (i >= list.length) {
        results.sort((a, b) => a.total - b.total);
        btn.disabled = false;
        btn.textContent = t("solve");
        renderResults(results, failed);
        return;
      }
      const r = list[i++];
      const res = state.mode === "own" ? solveOwn(r, state.people, opts) : solveRestaurant(r, state.people, opts);
      if (res) results.push(res); else failed.push(r.name);
      setTimeout(next, 0);
    })();
  }

  /* ---------- Wire up ---------- */
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
    state.lang = b.dataset.lang;
    // translate untouched default names ("Henkilö 2" <-> "Person 2")
    state.people.forEach((p) => {
      const m = p.name.match(/^(Henkilö|Person) (\d+)$/);
      if (m) p.name = `${T[state.lang].person} ${m[2]}`;
    });
    save(); applyStaticTexts(); renderPeople(); renderOptions(); clearResults();
  }));
  $("#addPerson").addEventListener("click", () => {
    const last = state.people[state.people.length - 1];
    const p = newPerson(uid++);
    if (last) p.pcs = last.pcs;
    state.people.push(p);
    update();
  });
  $("#maxEta").addEventListener("change", (e) => { state.maxEta = Number(e.target.value); save(); clearResults(); });
  $("#minRating").addEventListener("change", (e) => { state.minRating = Number(e.target.value); save(); clearResults(); });
  $("#buffer").addEventListener("input", (e) => {
    state.buffer = Number(e.target.value);
    renderBuffer();
    save(); clearResults();
  });
  $("#fees").addEventListener("input", (e) => { state.fees = Math.max(0, Number(e.target.value) || 0); save(); clearResults(); });
  $("#variety").addEventListener("change", (e) => { state.variety = e.target.checked; save(); clearResults(); });
  document.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener("change", () => {
    if (r.checked) { state.mode = r.value; save(); clearResults(); }
  }));
  $("#solve").addEventListener("click", runSolve);

  applyStaticTexts();
  renderPeople();
  renderOptions();

  // exposed for testing in the browser console
  window.__sushi = { solveRestaurant, restaurants, state: () => state };
})();
