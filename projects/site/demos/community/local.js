const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
function read(k) {
  try {
    const v = JSON.parse(localStorage.getItem(k) || "[]");
    return Array.isArray(v)
      ? v.filter((x) =>
          k === "codnest-town-saved"
            ? Number.isInteger(x)
            : x && typeof x === "object",
        )
      : [];
  } catch {
    return [];
  }
}
function write(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    toast(
      "Nem sikerült menteni. Engedélyezd a böngésző helyi tárolását, majd próbáld újra.",
    );
    return false;
  }
}
let page = "home",
  village = "Mindkét falu",
  query = "",
  saved = read("codnest-town-saved"),
  transport = {
    mode: "Busz",
    direction: "Oda",
    day: "Munkanap",
    v: "Csíkszentsimon",
  },
  booking = {
    kind: "Háziorvosi vizsgálat",
    v: "Csíkszentsimon",
    date: "",
    slot: "",
  };
const cats = [
  ["news", "▤", "Hírek és közlemények", "Helyi tudnivalók"],
  ["events", "▦", "Események", "Találkozzunk helyben"],
  ["sights", "◇", "Látnivalók", "A község értékei"],
  ["services", "⌂", "Helyi szolgáltatások", "Minden a közelben"],
  ["culture", "♧", "Kultúra és közösség", "Hagyomány és zene"],
  ["sport", "↗", "Sport és szabadidő", "Mozdulj ki velünk"],
];
const data = [
  {
    id: 101,
    cat: "sights",
    title: "Csíki Sör Manufaktúra",
    tag: "Helyi élmény",
    text: "Ismerd meg a csíkszentsimoni sörmanufaktúrát és a sörkészítés világát. Látogatóprogram, kóstoló és helyi ízek egy helyen.",
    hours: "H–Szo 10:00–17:00 · minta",
    address: "Csíkszentsimon · bemutató helyszín",
    email: "manufaktura@example.invalid",
    extra:
      "A látogatás előzetes egyeztetéshez kötött. A bemutatóban megadott nyitvatartás és kapcsolat mintaadat.",
    source: "https://visitharghita.ro/hu/places/csikisor",
  },
  {
    id: 102,
    cat: "sights",
    title: "Csíki Csipszgyár",
    tag: "Családi program",
    text: "Hogyan lesz a burgonyából ropogós csipsz? A helyi gyártás és a kóstolóprogram bemutató adatlapja.",
    hours: "H–P 10:00–16:00 · minta",
    address: "Csíkszentsimon · bemutató helyszín",
    email: "csipsz@example.invalid",
    extra:
      "A gyárlátogatás lehetőségét és feltételeit a szervezővel kell egyeztetni.",
    source: "https://visitharghita.ro/en/places/csikicsipsz",
  },
  {
    id: 103,
    cat: "culture",
    title: "Csíkszentsimoni Ifjúsági Koncert Fúvószenekar",
    tag: "Zene és közösség",
    text: "A község fúvós hagyományai, közös muzsikálás és koncertélmények. Nézd meg a bemutató fellépésnaptárt!",
    hours: "Próba: péntek 18:00 · minta",
    address: "Kultúrotthon · bemutató helyszín",
    email: "fuvoszenekar@example.invalid",
    extra:
      "A fellépések bemutatóprogramok, nem a zenekar hivatalos koncertnaptára.",
    source:
      "https://harghitacounty.ro/kozerdeku-informaciok/kulturalis-egyesuletek/",
  },
  {
    id: 104,
    cat: "services",
    title: "Helyi turkáló",
    tag: "Üzlet · minta",
    text: "Második esély a ruháknak. Használt ruhák, gyermekholmik és szezonális darabok helyben.",
    hours: "H–P 09:00–17:00, Szo 09:00–12:00 · minta",
    address: "Központ, 12. · mintacím",
    email: "turkalo@example.invalid",
  },
  {
    id: 105,
    cat: "services",
    title: "Általános iskola",
    tag: "Oktatás · minta",
    text: "Iskolai ügyintézés, szülői tudnivalók, tanórán kívüli foglalkozások és iskolai események.",
    hours: "Titkárság: H–P 08:00–14:00 · minta",
    address: "Iskola utca 1. · mintacím",
    email: "iskola@example.invalid",
  },
  {
    id: 106,
    cat: "services",
    title: "Óvoda és napközi",
    tag: "Gyermekek · minta",
    text: "Beiratkozási tudnivalók, csoportok, napirend és szülői tájékoztatás.",
    hours: "H–P 07:30–16:30 · minta",
    address: "Iskola utca 3. · mintacím",
    email: "ovoda@example.invalid",
  },
  {
    id: 107,
    cat: "services",
    title: "Helyi élelmiszerbolt",
    tag: "Bevásárlás · minta",
    text: "Mindennapi alapanyagok, pékáru és háztartási termékek a közelben.",
    hours: "H–Szo 07:00–20:00 · minta",
    address: "Központ, 8. · mintacím",
    email: "bolt@example.invalid",
  },
  {
    id: 108,
    cat: "services",
    title: "Családorvosi rendelő",
    tag: "Egészségügy · minta",
    text: "Vizsgálat, kontroll és receptügyintézés. Válassz időpontot a bemutató foglalási felületen.",
    hours: "H–P 08:00–14:00 · minta",
    address: "Rendelő utca 2. · mintacím",
    email: "rendelo@example.invalid",
  },
  {
    id: 109,
    cat: "sights",
    title: "Templomok és faluséta",
    tag: "Helyi örökség",
    text: "Fedezd fel Csíkszentsimon és Csatószeg templomait, utcáit és a falukép apró részleteit.",
    hours: "Külső séta: szabadon · a látogatást egyeztesd",
    address: "A két település központja",
    email: "faluseta@example.invalid",
  },
  {
    id: 110,
    cat: "culture",
    title: "Kultúrotthon és közösségi élet",
    tag: "Közösségi tér · minta",
    text: "Zenés estek, kézműves foglalkozások, néptánc és közös ünnepek találkozóhelye.",
    hours: "Programok szerint · minta",
    address: "Központ, 20. · mintacím",
    email: "kultura@example.invalid",
  },
  {
    id: 111,
    cat: "sport",
    title: "Kerékpárral a falvak között",
    tag: "Szabadidő · minta",
    text: "Könnyed közösségi tekerés a falusi utcák és mezők mentén. Bemutató útvonal: 8 km, körülbelül 50 perc.",
    hours: "Javasolt indulás: 09:00 · minta",
    address: "Találkozó: központ · mintapont",
    email: "kerekpar@example.invalid",
  },
  {
    id: 112,
    cat: "sport",
    title: "Közösségi sportpálya",
    tag: "Mozgás · minta",
    text: "Baráti labdajátékok és délutáni mozgás a helyi közösségnek.",
    hours: "H–V 09:00–20:00 · minta",
    address: "Sport utca 4. · mintacím",
    email: "sport@example.invalid",
  },
  {
    id: 113,
    cat: "news",
    title: "Helyi élmények egy helyen",
    tag: "Bemutatóközlemény",
    text: "A manufaktúra, a csipszgyár, a zenekar és a falusi szolgáltatások most már az alkalmazásból is felfedezhetők.",
    date: "2026. november 2. · minta",
  },
  {
    id: 114,
    cat: "news",
    title: "Iskolai és óvodai tudnivalók",
    tag: "Bemutatóközlemény",
    text: "Szülői tájékoztató és intézményi elérhetőségek a Helyi szolgáltatások menüben.",
    date: "2026. november 3. · minta",
  },
  {
    id: 115,
    cat: "events",
    title: "Fúvószenekari koncert",
    tag: "Fellépés · minta",
    text: "A Csíkszentsimoni Ifjúsági Koncert Fúvószenekar bemutató koncertprogramja. Családoknak is ajánlott.",
    date: "2026. november 14. · 18:00",
    address: "Kultúrotthon · mintahelyszín",
  },
  {
    id: 116,
    cat: "events",
    title: "Adventi fúvósmuzsika",
    tag: "Fellépés · minta",
    text: "Ünnepváró dallamok és közösségi találkozás. Szemléltető esemény, nem hivatalos fellépés.",
    date: "2026. december 5. · 17:00",
    address: "Központi tér · mintahelyszín",
  },
  {
    id: 117,
    cat: "events",
    title: "Kézműves családi délután",
    tag: "Program · minta",
    text: "Közös alkotás, helyi motívumok és családi kikapcsolódás.",
    date: "2026. november 21. · 15:00",
    address: "Kultúrotthon · mintahelyszín",
  },
  {
    id: 118,
    cat: "services",
    title: "Gyógyszertár",
    tag: "Egészségügy · minta",
    text: "Gyógyszerkiadás és gyógyszerészi tanácsadás bemutató adatlapja.",
    hours: "H–P 08:00–16:00 · minta",
    address: "Rendelő utca 4. · mintacím",
    email: "patika@example.invalid",
  },
];
data.splice(
  data.findIndex((i) => i.id === 117),
  1,
);
Object.assign(
  data.find((i) => i.id === 116),
  {
    title: "Csíkszéki Gazdanapok",
    tag: "Gazdanapok · minta",
    text: "Mezőgazdasági gépbemutató, helyi termékek, kézműves vásár és családi programok. A helyi Gazdanapok jellegét bemutató eseményminta.",
    date: "2027. szeptember 26. · 10:00 · minta",
    address: "Közösségi rendezvénytér · mintahelyszín",
  },
);
const photoFor = {
  news: 0,
  events: 1,
  sights: 2,
  services: 3,
  culture: 4,
  sport: 5,
};
function pic(cat) {
  let n = photoFor[cat] || 0;
  return `background-image:url('reference-categories-v2.webp');background-size:200% 300%;background-position:${n % 2 ? 100 : 0}% ${Math.floor(n / 2) * 50}%`;
}
function notice(
  t = "Bemutatóadatok: az időpontok, címek és elérhetőségek szemléltető példák.",
) {
  return `<p class="notice">${t}</p>`;
}
function toast(t) {
  $("#toast").textContent = t;
  $("#toast").style.display = "block";
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(
    () => ($("#toast").style.display = "none"),
    4500,
  );
}
function open(html) {
  $("#modal-content").innerHTML = html;
  if (!$("#modal").open) $("#modal").showModal();
}
function context() {
  return village === "Mindkét falu" ? "Csíkszentsimon" : village;
}
function chips(values, key, current) {
  return `<div class="segmented">${values.map((v) => `<button type="button" data-setting="${key}" data-value="${esc(v)}" class="${v === current ? "on" : ""}" aria-pressed="${v === current}">${esc(v)}</button>`).join("")}</div>`;
}
function select(name, label, options, value) {
  return `<div class="field"><span id="label-${name}">${label}</span><div class="custom-select"><button type="button" class="select-trigger" aria-labelledby="label-${name}" aria-expanded="false" data-dropdown="${name}"><span>${esc(value || options[0])}</span><b>⌄</b></button><input type="hidden" name="${name}" value="${esc(value || options[0])}"><div class="select-options" role="group" aria-label="${label}" hidden>${options.map((o) => `<button type="button" data-option="${name}" data-value="${esc(o)}">${esc(o)}</button>`).join("")}</div></div></div>`;
}
function cards(list) {
  return list.length
    ? `<div class="news-grid">${list.map((i) => `<article class="article"><div class="listing-photo">${itemArt(i)}</div><div class="listing-body"><small>${esc(i.tag)}</small><button class="save" data-save="${i.id}" aria-label="Mentés" aria-pressed="${saved.includes(i.id)}">${saved.includes(i.id) ? "♥" : "♡"}</button><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p>${i.date ? `<div class="meta">▦ ${esc(i.date)}</div>` : ""}<button class="primary" data-item="${i.id}">Megnézem ↗</button></div></article>`).join("")}</div>`
    : '<div class="empty">Nincs találat. Próbálj másik keresőkifejezést.</div>';
}
function render() {
  document.body.classList.toggle("village-csatoszeg", village === "Csatószeg");
  document
    .querySelectorAll("[data-page]")
    .forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  $("#hero").style.display = page === "home" || query ? "block" : "none";
  $("#breadcrumb").textContent = page;
  let html = "";
  if (query) {
    let q = query.toLocaleLowerCase("hu");
    html =
      '<h2>Keresési találatok</h2><p class="local-intro">Mindkét település közös bemutatókínálatából.</p>' +
      cards(
        data.filter((i) =>
          (i.title + " " + i.text + " " + i.tag)
            .toLocaleLowerCase("hu")
            .includes(q),
        ),
      );
  } else if (page === "home" || page === "explore") {
    html =
      (page === "home"
        ? '<h2>Miben segíthetünk?</h2><div class="quick"><button data-action="medical"><b>♡</b>Orvosi időpont</button><button data-action="transport"><b>▣</b>Menetrend</button><button data-action="office"><b>▤</b>Ügyintézés</button><button data-action="waste"><b>♲</b>Hulladéknaptár</button></div>'
        : "") +
      '<h2>Fedezd fel a községet</h2><div class="cards">' +
      cats
        .map(
          (c) =>
            `<button class="card" data-category="${c[0]}" >${categoryArt(c[0])}<span class="icon">${c[1]}</span><strong>${c[2]}</strong></button>`,
        )
        .join("") +
      '</div><div class="rows"><button class="row" data-action="health">♡ Egészségügy <span>↗</span></button><button class="row" data-action="transport">▣ Közlekedés <span>↗</span></button></div><div class="demo-banner">Helyi bemutató · A programok, menetrendek és foglalások mintaadatok.</div>';
  } else if (page === "saved") {
    html =
      '<h2>Elmentett kedvenceim</h2><p class="local-intro">Ezen az eszközön megőrzött tartalmak.</p>' +
      cards(data.filter((i) => saved.includes(i.id)));
  } else if (page === "office") {
    html =
      '<h2>Ügyintézés</h2><p class="local-intro">Válassz ügyet, és intézd áttekinthetően.</p><div class="office-grid">' +
      [
        "Adók és illetékek",
        "Anyakönyvi ügyek",
        "Igazolások és kérelmek",
        "Építési ügyek",
      ]
        .map(
          (t) =>
            `<button class="row" data-procedure="${t}">▤ ${t}<span>↗</span></button>`,
        )
        .join("") +
      '<button class="row" data-action="appointment">▦ Hivatali időpont<span>↗</span></button><button class="row" data-action="report">⚑ Bejelentés<span>↗</span></button><button class="row" data-action="records">▤ Saját ügyeim<span>↗</span></button></div>' +
      notice();
  } else {
    let c = cats.find((c) => c[0] === page);
    html =
      `<h2>${c?.[2] || "Helyi tudnivalók"}</h2><p class="local-intro">${esc(village)} · Közös bemutatókínálat a két településnek.</p>` +
      notice() +
      cards(data.filter((i) => i.cat === page));
  }
  $("#content").innerHTML = html;
}
function go(p) {
  page = p;
  query = "";
  $("#search").value = "";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function detail(id) {
  let i = data.find((i) => i.id === id);
  if (!i) return;
  open(
    `<div class="detail-photo">${itemArt(i)}</div><span class="demo">${esc(i.tag)}</span><h2>${esc(i.title)}</h2><p>${esc(i.text)}</p>${i.extra ? `<p>${esc(i.extra)}</p>` : ""}<div class="info-stack">${i.date ? `<div>▦ <strong>${esc(i.date)}</strong><small>Mintaidőpont</small></div>` : ""}${i.hours ? `<div>◷ <strong>${esc(i.hours)}</strong></div>` : ""}${i.address ? `<div>⌖ <strong>${esc(i.address)}</strong></div>` : ""}${i.email ? `<div>✉ <strong>${i.email}</strong><small>Nem működő minta e-mail · Telefonszám: +40 7xx xxx xxx</small></div>` : ""}</div>${
      i.id === 103
        ? "<h3>Következő fellépések · mintanaptár</h3>" +
          data
            .filter((x) => x.id === 115)
            .map(
              (x) =>
                `<button class="event-line" data-item="${x.id}"><span>▦</span><span><b>${x.title}</b><small>${x.date}</small></span><span>↗</span></button>`,
            )
            .join("")
        : ""
    }${i.id === 108 ? '<button class="primary wide" data-action="medical">Rendelői időpont foglalása</button>' : ""}${i.cat === "events" ? `<button class="primary wide" data-save="${i.id}">${saved.includes(i.id) ? "♥ Elmentve" : "♡ Esemény mentése"}</button>` : ""}${i.source ? `<p><a href="${i.source}" target="_blank" rel="noopener">Helyi információ forrása ↗</a></p>` : ""}${notice()}`,
  );
}
function transportView() {
  let t = transport;
  let bus = t.mode === "Busz",
    out = t.direction === "Oda",
    cs = t.v === "Csatószeg";
  let base = bus
    ? out
      ? [360, 425, 560, 740, 910, 1070]
      : [390, 470, 630, 820, 980, 1140]
    : out
      ? [370, 535, 765, 1000]
      : [430, 640, 850, 1120];
  if (t.day === "Hétvége") base = base.filter((_, n) => n % 2 === 0);
  let delta = cs ? (bus ? 8 : 10) : 0;
  let fmt = (m) =>
    String(Math.floor(m / 60)).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0");
  let rows = base
    .map((m, n) => {
      let start = m + (out ? delta : cs ? 5 : 0),
        duration = (bus ? 35 : 28) + (cs ? 7 : 0);
      return `<div class="journey"><span class="journey-icon">${bus ? "▣" : "▥"}</span><div><b>${fmt(start)} <span>→</span> ${fmt(start + duration)}</b><small>${duration} perc · ${bus ? "Bemutatóbusz" : "Bemutatóvonat"} ${n + 1}</small></div><span class="route-badge">MINTA</span></div>`;
    })
    .join("");
  open(
    `<span class="demo">KÖZLEKEDÉS</span><h2>Jövet-menet, egyszerűen</h2>${notice("Szemléltető menetrend. Az indulások, megállók és menetidők kitalált mintaadatok; utazás tervezésére nem használhatók.")}<label class="field">Település</label>${chips(["Csíkszentsimon", "Csatószeg"], "tv", t.v)}${chips(["Busz", "Vonat"], "mode", t.mode)}${chips(["Oda", "Vissza"], "direction", t.direction)}${chips(["Munkanap", "Hétvége"], "day", t.day)}<div class="route-title"><b>${out ? t.v : "Csíkszereda"}</b><span>→</span><b>${out ? "Csíkszereda" : t.v}</b></div><p class="local-intro">${bus ? "Központi megálló" : "Vasúti felszállópont"} · mintahelyszín</p>${rows}<p class="notice">A két faluhoz külön bemutatóidők tartoznak. A vasúti felszállópont és a csatlakozás az éles menetrendben ellenőrizendő.</p>`,
  );
}
function medical() {
  let dates = [];
  for (let offset = 1; dates.length < 5; offset++) {
    let d = new Date();
    d.setDate(d.getDate() + offset);
    if (d.getDay() !== 0 && d.getDay() !== 6)
      dates.push(
        d.getFullYear() +
          "-" +
          String(d.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(d.getDate()).padStart(2, "0"),
      );
  }
  if (!booking.date) booking.date = dates[0];
  let used = read("codnest-town-bookings")
    .filter((x) => x.date === booking.date && x.v === booking.v)
    .map((x) => x.slot);
  open(
    `<span class="demo">RENDELŐI IDŐPONT</span><h2>Válassz egy szabad időpontot</h2>${notice("Bemutatófoglalás. Nem kerül elküldésre a rendelőnek. Ne adj meg valódi személyes vagy egészségügyi adatot.")}<form id="medical-form">${select("medical-village", "Rendelő", ["Csíkszentsimon", "Csatószeg"], booking.v)}${select("medical-kind", "Vizsgálat típusa", ["Háziorvosi vizsgálat", "Kontrollvizsgálat", "Receptügyintézés"], booking.kind)}<label class="field">Orvos<input value="Dr. Minta Anna · bemutatóorvos" readonly></label><div class="field"><span>Választott nap</span><div class="date-grid">${dates.map((d) => `<button type="button" data-book-date="${d}" class="${d === booking.date ? "on" : ""}"><small>${new Date(d + "T12:00:00").toLocaleDateString("hu-HU", { weekday: "short" })}</small>${d.slice(5).replace("-", ".")}</button>`).join("")}</div></div><div class="field"><span>Elérhető idősávok · minta</span><div class="slot-grid">${["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"].map((s, n) => `<button type="button" data-slot="${s}" ${used.includes(s) || n === 3 ? "disabled" : ""} class="${s === booking.slot ? "on" : ""}">${s}${used.includes(s) || n === 3 ? "<small>foglalt</small>" : ""}</button>`).join("")}</div></div><label class="field">Bemutatónév<input name="demoName" value="Minta Vendég" required maxlength="70"></label><label class="field">Minta e-mail<input value="vendeg@example.invalid" readonly></label><label class="check"><input type="checkbox" name="consent" required><span>Tudomásul veszem, hogy ez helyben tárolt próbafoglalás.</span></label><button class="primary wide" ${!booking.slot ? "disabled" : ""}>Bemutató-időpont lefoglalása</button></form><button class="text-button" data-action="records">Saját foglalásaim megtekintése ↗</button>`,
  );
}
function records() {
  let list = read("codnest-town-bookings");
  open(
    "<h2>Saját próbafoglalásaim</h2><p>Az ezen a böngészőn mentett időpontok. Valódi foglalás nem történt.</p>" +
      (list.length
        ? list
            .map(
              (x) =>
                `<div class="record"><span class="demo">HELYBEN MENTVE · ${esc(x.id)}</span><h3>${esc(x.kind)}</h3><p>${esc(x.v)} · ${esc(x.date)} · ${esc(x.slot)}</p><button class="outline" data-cancel="${esc(x.id)}">Próbafoglalás lemondása</button></div>`,
            )
            .join("")
        : '<div class="empty">Még nincs próbafoglalásod.</div>'),
  );
}
function action(a) {
  if (a === "office") return go("office");
  if (a === "transport") {
    transport.v = context();
    return transportView();
  }
  if (a === "medical") {
    booking.v = context();
    booking.slot = "";
    return medical();
  }
  if (a === "records") return records();
  if (a === "health")
    return open(
      "<h2>Egészségügy helyben</h2>" +
        notice() +
        '<div class="health-card"><span>♡</span><h3>Családorvosi rendelő</h3><p>Dr. Minta Anna · bemutatóorvos<br>H–P 08:00–14:00 · mintarendelés<br>rendelo@example.invalid<br>+40 7xx xxx xxx · mintaszám</p><button class="primary wide" data-action="medical">Időpontot foglalok</button></div><button class="row wide" data-item="118">Gyógyszertár és elérhetőségek ↗</button><button class="text-button" data-action="records">Saját foglalásaim ↗</button>',
    );
  if (a === "contacts")
    return open(
      "<h2>Elérhetőségek</h2>" +
        notice() +
        '<div class="info-stack">' +
        [
          [
            "Polgármesteri hivatal",
            "hivatal@example.invalid",
            "H–P 08:00–15:00",
          ],
          ["Iskola és óvoda", "oktatas@example.invalid", "H–P 08:00–14:00"],
          ["Rendelő", "rendelo@example.invalid", "H–P 08:00–14:00"],
          ["Kultúrotthon", "kultura@example.invalid", "Program szerint"],
        ]
          .map(
            (x) =>
              `<div><strong>${x[0]}</strong><small>${x[1]}<br>+40 7xx xxx xxx · mintaszám<br>${x[2]} · minta</small></div>`,
          )
          .join("") +
        "</div>",
    );
  if (a === "waste")
    return open(
      "<h2>Hulladéknaptár</h2>" +
        notice("Bemutatónaptár, a napok nem valós szállítási adatok.") +
        select(
          "waste-village",
          "Település",
          ["Csíkszentsimon", "Csatószeg"],
          context(),
        ) +
        '<div class="info-stack"><div><strong>♲ Vegyes hulladék</strong><small>Hétfő · 07:00 · minta</small></div><div><strong>♲ Szelektív hulladék</strong><small>Kéthetente szerda · 07:00 · minta</small></div><div><strong>♧ Zöldhulladék</strong><small>Péntek · előzetes egyeztetéssel · minta</small></div></div>',
    );
  if (a === "report")
    return open(
      "<h2>Bejelentés a községben</h2>" +
        notice(
          "A próba helyben kerül tárolásra, nem jut el a hivatalhoz. Ne adj meg személyes adatot.",
        ) +
        '<form id="report-form">' +
        select("v", "Település", ["Csíkszentsimon", "Csatószeg"], context()) +
        select("type", "Probléma típusa", [
          "Közvilágítás",
          "Úthiba",
          "Hulladék",
          "Egyéb",
        ]) +
        '<label class="field">Helyszín<input name="place" placeholder="Példa utca, központ" required maxlength="150"></label><label class="field">Rövid leírás<textarea name="description" placeholder="Írd le, mi történt…" required maxlength="1500"></textarea></label><label class="check"><input type="checkbox" required><span>Ez egy bemutató-bejelentés.</span></label><button class="primary wide">Próbabejelentés mentése</button></form>',
    );
  if (a === "appointment")
    return open(
      "<h2>Hivatali időpontkérés</h2>" +
        notice("Ez bemutató időpontkérés, valódi foglalás nem történik.") +
        '<form id="office-form">' +
        select("office-type", "Ügytípus", [
          "Általános ügyintézés",
          "Adók és illetékek",
          "Igazolások",
        ]) +
        select("office-day", "Nap", [
          "Következő hétfő · minta",
          "Következő kedd · minta",
          "Következő szerda · minta",
        ]) +
        select("office-time", "Idősáv", [
          "09:00–09:30",
          "10:00–10:30",
          "11:00–11:30",
        ]) +
        '<label class="check"><input type="checkbox" required><span>Bemutató időpontkérést indítok.</span></label><button class="primary wide">Próbakérés mentése</button></form>',
    );
}
function itemPic(i) {
  let n = { 101: 0, 102: 1, 105: 2, 106: 2, 108: 3, 118: 3 }[i.id];
  if (n === undefined) return pic(i.cat);
  return `background-image:url('reference-details-v2.webp');background-size:200% 200%;background-position:${n % 2 ? 100 : 0}% ${n > 1 ? 100 : 0}%`;
}

function artwork(file, w, h, cols, rows, n) {
  const cw = w / cols,
    ch = h / rows,
    x = (n % cols) * cw + 6,
    y = Math.floor(n / cols) * ch + 6;
  return `<svg class="photo-art" viewBox="${x} ${y} ${cw - 12} ${ch - 12}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="${file}" width="${w}" height="${h}"/></svg>`;
}
function categoryArt(cat) {
  return artwork(
    "reference-categories-v2.webp",
    1536,
    1024,
    2,
    3,
    photoFor[cat] || 0,
  );
}
function itemArt(i) {
  let n = { 101: 0, 102: 1, 105: 2, 106: 2, 108: 3 }[i.id];
  if (n !== undefined)
    return artwork("reference-details-v2.webp", 2172, 724, 2, 2, n);
  n = { 107: 0, 118: 1, 112: 2, 110: 3 }[i.id];
  if (n !== undefined)
    return artwork("reference-services-v2.webp", 1536, 1024, 2, 2, n);
  if (i.id === 103 || i.id === 115) return categoryArt("culture");
  if (i.id === 116) return categoryArt("events");
  return categoryArt(i.cat);
}
