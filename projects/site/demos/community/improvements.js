/* Navigation, resilient demo workflows and accessible interactions. */
const normalize = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const baseRender = render,
  baseAction = action,
  baseDetail = detail,
  baseOpen = open;
let restoring = false,
  modalTrigger = null,
  medicalDraft = { name: "Minta Vendég", consent: false },
  officeDraft = {},
  reportDraft = {},
  wasteVillage = "Csíkszentsimon";
const features = [
  [
    "transport",
    "Menetrend: busz és vonat",
    "busz vonat menetrend jarat utazas szereda kozlekedes",
  ],
  [
    "medical",
    "Orvosi időpont",
    "orvos doktor rendelo rendeles recept foglalas",
  ],
  [
    "weather",
    "Időjárás, 7 napos előrejelzés",
    "idojaras homerseklet eso szel elorejelzes",
  ],
  ["waste", "Hulladéknaptár", "szemet hulladek kuka elszallitas"],
  ["contacts", "Elérhetőségek", "telefon cim email hivatal kapcsolat"],
  ["records", "Saját ügyeim", "ugy foglalas bejelentes idopont sajat"],
  ["report", "Közterületi bejelentés", "uthiba lampa kozvilagitas bejelentes"],
];
function today() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
function nextDays(count = 10) {
  let days = [],
    d = new Date(today() + "T12:00:00Z");
  for (let n = 0; days.length < count && n < 60; n++) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (![0, 6].includes(d.getUTCDay()))
      days.push(d.toISOString().slice(0, 10));
  }
  return days;
}
function dateText(d) {
  return new Date(d + "T12:00:00Z").toLocaleDateString("hu-HU", {
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "Europe/Bucharest",
  });
}
function formValues(id) {
  const f = document.getElementById(id);
  if (!f) return {};
  const v = Object.fromEntries(new FormData(f));
  v.consent = !!f.querySelector('[name="consent"]:checked');
  return v;
}
function captureDraft() {
  if ($("#medical-form"))
    Object.assign(medicalDraft, formValues("medical-form"));
  if ($("#office-form")) Object.assign(officeDraft, formValues("office-form"));
  if ($("#report-form")) Object.assign(reportDraft, formValues("report-form"));
}
open = function (html) {
  modalTrigger = document.activeElement;
  baseOpen(html);
  const h = $("#modal-content h2");
  if (h) {
    h.id = "dialog-heading";
    $("#modal").setAttribute("aria-labelledby", "dialog-heading");
    h.tabIndex = -1;
  }
  if (!$("#modal-content .dialog-back"))
    $("#modal-content").insertAdjacentHTML(
      "afterbegin",
      '<button class="text-button dialog-back" data-dialog-back>← Vissza</button>',
    );
  requestAnimationFrame(() => {
    (h || $("#modal .close")).focus({ preventScroll: true });
  });
};
function route(patch = {}, replace = false) {
  captureDraft();
  const params = new URLSearchParams(location.hash.slice(1));
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === "") params.delete(k);
    else params.set(k, v);
  }
  if (!params.has("page")) params.set("page", page);
  if (!params.has("v")) params.set("v", village);
  const url = "#" + params.toString();
  if (url !== location.hash)
    history[replace ? "replaceState" : "pushState"]({ app: true }, "", url);
  applyRoute();
}
function applyRoute() {
  restoring = true;
  const p = new URLSearchParams(location.hash.slice(1)),
    valid = ["home", "explore", "office", "saved", ...cats.map((c) => c[0])];
  page = valid.includes(p.get("page")) ? p.get("page") : "home";
  village = ["Csíkszentsimon", "Csatószeg"].includes(p.get("v"))
    ? p.get("v")
    : "Mindkét falu";
  query = p.get("q") || "";
  $("#search").value = query;
  render();
  if (p.has("item")) detail(+p.get("item"));
  else if (p.has("action")) action(p.get("action"));
  else if (p.has("procedure")) procedure(p.get("procedure"));
  else if ($("#modal").open) $("#modal").close();
  restoring = false;
}
go = function (p) {
  route({ page: p, q: null, item: null, action: null, procedure: null });
  window.scrollTo({ top: 0, behavior: "smooth" });
  $("#content").focus({ preventScroll: true });
};
detail = function (id) {
  if (!restoring) return route({ item: id, action: null, procedure: null });
  baseDetail(id);
  const i = data.find((x) => x.id === id);
  if (!i) return;
  $("#modal-content").insertAdjacentHTML(
    "beforeend",
    `<div class="detail-actions"><button class="outline" data-share="${id}">↗ Link másolása</button>${i.cat === "events" ? `<button class="outline" data-calendar="${id}">▦ Hozzáadás a naptárhoz</button>` : ""}</div>`,
  );
  const save = $("#modal-content [data-save]");
  if (save) {
    save.textContent = saved.includes(id)
      ? "♥ Mentve a kedvencekhez"
      : "♡ Mentés kedvencekhez";
    save.setAttribute("aria-pressed", saved.includes(id));
  }
};
render = function () {
  baseRender();
  document.querySelectorAll("[data-village]").forEach((b) => {
    b.classList.toggle("selected", b.dataset.village === village);
    b.setAttribute("aria-pressed", b.dataset.village === village);
  });
  document.querySelectorAll("[data-page]").forEach((b) => {
    if (b.dataset.page === page) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  $("#content").tabIndex = -1;
  if (query) {
    const q = normalize(query),
      tokens = q.split(/\s+/).filter(Boolean),
      found = features.filter((x) =>
        tokens.every((t) => normalize(x[1] + " " + x[2]).includes(t)),
      ),
      list = data.filter((i) =>
        tokens.every((t) =>
          normalize(i.title + " " + i.text + " " + i.tag).includes(t),
        ),
      );
    $("#content").innerHTML =
      '<h2>Keresési találatok</h2><p class="local-intro">Közös tartalmak és szolgáltatások mindkét faluból.</p>' +
      found
        .map(
          (x) =>
            `<button class="row wide" data-action="${x[0]}">${x[1]} <span>↗</span></button>`,
        )
        .join("") +
      (list.length ? cards(list) : "") +
      (found.length || list.length
        ? ""
        : '<p class="notice">Próbáld például: busz, orvos, iskola, sör. Vagy válassz az alábbiakból.</p>' +
          features
            .slice(0, 4)
            .map(
              (x) =>
                `<button class="row wide" data-action="${x[0]}">${x[1]} ↗</button>`,
            )
            .join("")) +
      '<button class="text-button" data-clear-search>Keresés törlése</button>';
  } else if (page === "office")
    $("#content").insertAdjacentHTML(
      "beforeend",
      '<button class="row wide" data-action="contacts">Elérhetőségek ↗</button>',
    );
  if (page !== "home")
    $("#content").insertAdjacentHTML(
      "afterbegin",
      '<button class="text-button" data-page="home">← Kezdőlap</button>',
    );
};
function locationChoice() {
  return (
    "<h2>Válassz települést</h2><p>Ehhez a szolgáltatáshoz egy település szükséges.</p>" +
    ["Csíkszentsimon", "Csatószeg"]
      .map(
        (v) =>
          `<button class="row wide" data-choose-village="${v}">${v} ↗</button>`,
      )
      .join("")
  );
}
action = function (a) {
  if (a === "office") return go("office");
  if (!restoring) return route({ action: a, item: null, procedure: null });
  if (
    [
      "medical",
      "transport",
      "weather",
      "waste",
      "appointment",
      "report",
    ].includes(a) &&
    village === "Mindkét falu"
  )
    return open(locationChoice());
  if (a === "medical") {
    booking.v = context();
    return medical();
  }
  if (a === "records") return records();
  if (a === "transport") {
    transport.v = context();
    return transportView();
  }
  if (a === "waste") return wasteView();
  if (a === "appointment") return officeView();
  if (a === "report") return reportView();
  if (a === "weather") return weatherView();
  baseAction(a);
};
function medical() {
  captureDraft();
  const dates = nextDays();
  if (!dates.includes(booking.date)) {
    booking.date = dates[0];
    booking.slot = "";
  }
  const used = read("codnest-town-bookings")
    .filter((x) => x.date === booking.date && x.v === booking.v)
    .map((x) => x.slot);
  if (used.includes(booking.slot)) booking.slot = "";
  open(
    `<span class="demo">PRÓBAFOGLALÁS · ${esc(booking.v)}</span><h2>Rendelői időpont kipróbálása</h2>${notice("Helyi bemutató. A rendelő nem kap értesítést; más készülék foglaltságát nem mutatja. Ne adj meg valódi egészségügyi adatot.")}<form id="medical-form">${select("medical-kind", "Vizsgálat típusa", ["Háziorvosi vizsgálat", "Kontrollvizsgálat", "Receptügyintézés"], booking.kind)}<label class="field">Orvos<input readonly value="Dr. Minta Anna · bemutatóorvos"></label><fieldset><legend>Nap kiválasztása</legend><div class="date-grid">${dates.map((d) => `<button type="button" data-book-date="${d}" aria-pressed="${d === booking.date}" class="${d === booking.date ? "on" : ""}"><small>${new Date(d + "T12:00:00Z").toLocaleDateString("hu-HU", { weekday: "short" })}</small>${d.slice(5).replace("-", ".")}</button>`).join("")}</div></fieldset><fieldset><legend>Idősáv · ${esc(dateText(booking.date))}</legend><div class="slot-grid">${["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"].map((s) => `<button type="button" data-slot="${s}" aria-pressed="${booking.slot === s}" class="${booking.slot === s ? "on" : ""}" ${used.includes(s) ? "disabled" : ""}>${s}${used.includes(s) ? "<small>helyben foglalt</small>" : ""}</button>`).join("")}</div></fieldset><label class="field">Bemutatónév<input name="name" required maxlength="70" value="${esc(medicalDraft.name)}"></label><label class="check"><input type="checkbox" name="consent" ${medicalDraft.consent ? "checked" : ""} required><span>Tudomásul veszem, hogy ez nem valódi foglalás.</span></label><p class="form-help" role="status">${booking.slot ? "Választott időpont: " + booking.slot : "A folytatáshoz válassz egy idősávot."}</p><button class="primary wide" ${booking.slot ? "" : "disabled"}>Próbaidőpont mentése</button></form><button class="text-button" data-action="records">Saját ügyeim ↗</button>`,
  );
}
function officeView() {
  captureDraft();
  const dates = nextDays();
  if (!dates.includes(officeDraft.day)) officeDraft.day = dates[0];
  open(
    `<h2>Hivatali próbaidőpont</h2>${notice("Helyben mentett bemutató; a hivatalnak nem kerül elküldésre.")}<form id="office-form">${select("kind", "Ügytípus", ["Általános ügyintézés", "Adók és illetékek", "Igazolások"], officeDraft.kind)}${select("day", "Nap", dates, officeDraft.day)}${select("slot", "Idősáv", ["09:00", "10:00", "11:00"], officeDraft.slot)}<label class="check"><input type="checkbox" name="consent" ${officeDraft.consent ? "checked" : ""} required><span>Próbaidőpontot kérek.</span></label><button class="primary wide">Próbakérés mentése</button></form>`,
  );
}
function reportView() {
  captureDraft();
  open(
    `<h2>Közterületi próbabejelentés</h2><p class="local-intro">${esc(context())}</p>${notice("A hivatalhoz nem kerül elküldésre. Ne adj meg személyes adatot.")}<form id="report-form">${select("type", "Típus", ["Közvilágítás", "Úthiba", "Hulladék", "Egyéb"], reportDraft.type)}<label class="field">Helyszín<input name="place" required maxlength="150" value="${esc(reportDraft.place || "")}" placeholder="Példa utca, központ"></label><label class="field">Leírás<textarea name="description" required maxlength="1500">${esc(reportDraft.description || "")}</textarea></label><label class="check"><input type="checkbox" name="consent" ${reportDraft.consent ? "checked" : ""} required><span>Bemutató-bejelentést mentek.</span></label><button class="primary wide">Próbabejelentés mentése</button></form>`,
  );
}
function records() {
  const bookings = read("codnest-town-bookings").map((x) => ({
      ...x,
      recordType: "medical",
    })),
    office = read("codnest-town-office").map((x) => ({
      ...x,
      recordType: "office",
    })),
    reports = read("codnest-town-reports").map((x) => ({
      ...x,
      recordType: "report",
    })),
    all = [...bookings, ...office, ...reports];
  open(
    "<h2>Saját ügyeim</h2>" +
      notice(
        "Az ebben a böngészőben mentett próbák. Más készüléken nem látszanak; a hivatalnak és a rendelőnek nincsenek elküldve.",
      ) +
      (all.length
        ? all
            .map(
              (x) =>
                `<div class="record"><span class="demo">HELYBEN MENTVE · ${esc(x.id || "Korábbi próba")}</span><h3>${esc(x.kind || x.type || "Bejelentés")}</h3><p>${esc(x.v || "Közös bemutató")}<br>${esc(x.name || "")}${x.date ? " · " + esc(x.date) : ""} ${esc(x.slot || "")}${x.place ? "<br>" + esc(x.place) : ""}${x.description ? "<br>" + esc(x.description) : ""}</p>${x.id ? `<button class="outline" data-remove-record="${esc(x.id)}" data-record-type="${x.recordType}">${x.recordType === "report" ? "Próba törlése" : "Próba lemondása"}</button>` : ""}</div>`,
            )
            .join("")
        : '<div class="empty">Még nincs elmentett próbaügyed.</div>'),
  );
}
function wasteView() {
  const cs = context() === "Csatószeg";
  open(
    `<h2>Hulladéknaptár</h2><p class="local-intro">${esc(context())} · szemléltető naptár</p>${notice("Kitalált mintanapok, valós elszállításra nem használhatók.")}<div class="info-stack"><div><strong>Vegyes hulladék</strong><small>${cs ? "Kedd" : "Hétfő"} · 07:00 · minta</small></div><div><strong>Szelektív hulladék</strong><small>Kéthetente ${cs ? "csütörtök" : "szerda"} · 07:00 · minta</small></div><div><strong>Zöldhulladék</strong><small>${cs ? "Szombat" : "Péntek"} · egyeztetéssel · minta</small></div></div>`,
  );
}
function procedure(t) {
  open(
    `<h2>${esc(t)}</h2>${notice()}<div class="steps"><div><b>1</b><span>Válaszd ki az ügytípust.</span></div><div><b>2</b><span>Az iratlistát a hivatallal kell egyeztetni.</span></div><div><b>3</b><span>Próbáld ki az időpontkérést.</span></div></div><button class="primary wide" data-action="appointment">Hivatali próbaidőpont</button>`,
  );
}
function transportView() {
  const p = new URLSearchParams(location.hash.slice(1));
  transport.date = p.get("date") || transport.date || today();
  if (transport.date < today()) transport.date = today();
  transport.mode = p.get("mode") || transport.mode;
  transport.direction = p.get("direction") || transport.direction;
  const weekend = [0, 6].includes(
      new Date(transport.date + "T12:00:00Z").getUTCDay(),
    ),
    bus = transport.mode === "Busz",
    out = transport.direction === "Oda",
    cs = transport.v === "Csatószeg";
  let times = bus
    ? out
      ? [360, 425, 560, 740, 910, 1070]
      : [390, 470, 630, 820, 980, 1140]
    : out
      ? [370, 535, 765, 1000]
      : [430, 640, 850, 1120];
  if (weekend) times = times.filter((_, n) => n % 2 === 0);
  const now = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Bucharest",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .format(new Date())
      .split(":")
      .map(Number),
    minute = now[0] * 60 + now[1];
  const fmt = (m) =>
    String(Math.floor(m / 60)).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0");
  let nextMarked = false;
  open(
    `<h2>Menetrend kipróbálása</h2><p class="local-intro">${esc(transport.v)} · ${esc(dateText(transport.date))}</p>${notice("KITALÁLT MINTAMENETREND. Ne tervezz ezek alapján utazást. A megállók és járatok ellenőrzése még szükséges.")}<label class="field">Utazás napja</label>${select(
      "travel-date",
      "Nap",
      [
        ...new Set([
          today(),
          ...Array.from({ length: 6 }, (_, n) => {
            let d = new Date(today() + "T12:00:00Z");
            d.setUTCDate(d.getUTCDate() + n + 1);
            return d.toISOString().slice(0, 10);
          }),
        ]),
      ],
      transport.date,
    )}${chips(["Busz", "Vonat"], "mode", transport.mode)}${chips(["Oda", "Vissza"], "direction", transport.direction)}<div class="route-title"><b>${out ? transport.v : "Csíkszereda"}</b><span>→</span><b>${out ? "Csíkszereda" : transport.v}</b></div><p class="local-intro">${weekend ? "Hétvégi" : "Hétköznapi"} mintanap · ünnepi közlekedést nem modellez.<br>Felszállás: ${out ? transport.v : "Csíkszereda"} ${bus ? "központi megálló" : "vasúti felszállópont"} · mintahelyszín<br>Üzemeltető: Bemutatóközlekedés · nem valódi szolgáltató</p>${times
      .map((m, n) => {
        m += cs ? (out ? (bus ? 8 : 10) : 5) : 0;
        let duration = (bus ? 35 : 28) + (cs ? 7 : 0),
          next = !nextMarked && (transport.date !== today() || m >= minute);
        if (next) nextMarked = true;
        return `<div class="journey"><div><b>${fmt(m)} → ${fmt(m + duration)}</b><small>${duration} perc · mintajárat ${n + 1}${next ? " · Következő a mintanapon" : ""}</small></div></div>`;
      })
      .join(
        "",
      )}${!nextMarked ? '<p class="notice">Ma már nincs további mintajárat. Válassz másik napot.</p>' : ""}<button class="outline wide" data-share-action>Menetrend linkjének másolása</button>`,
  );
}
function persistRecord(key, entry) {
  const list = read(key);
  if (
    key === "codnest-town-bookings" &&
    list.some(
      (x) => x.v === entry.v && x.date === entry.date && x.slot === entry.slot,
    )
  ) {
    toast("Az időpont ebben a böngészőben már foglalt.");
    booking.slot = "";
    medical();
    return false;
  }
  if (!write(key, [...list, entry])) return false;
  open(
    '<div class="success-icon">✓</div><h2>A próbát elmentettük</h2><p>A mentés csak ebben a böngészőben érhető el. Nem került elküldésre intézménynek.</p><button class="primary wide" data-action="records">Saját ügyeim megnyitása</button>',
  );
  return true;
}
async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.href);
    toast("A linket a vágólapra másoltuk.");
  } catch {
    open(
      `<h2>Megosztható link</h2><label class="field">Másold ki a hivatkozást<input readonly value="${esc(location.href)}"></label>`,
    );
  }
}
function calendar(id) {
  const i = data.find((x) => x.id === id),
    start = id === 115 ? "20261114T180000" : "20270926T100000",
    end = id === 115 ? "20261114T193000" : "20270926T180000";
  if (!i) return;
  const txt = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Kozseg Demo//HU",
      "BEGIN:VEVENT",
      "UID:demo-" + id + "@csikszentsimon-kozseg.vercel.app",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
        "Z",
      "DTSTART;TZID=Europe/Bucharest:" + start,
      "DTEND;TZID=Europe/Bucharest:" + end,
      "SUMMARY:BEMUTATO - " + i.title,
      "DESCRIPTION:Kitalalt mintaesemeny. Nem hivatalos program.",
      "LOCATION:" + i.address,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n"),
    url = URL.createObjectURL(
      new Blob([txt], { type: "text/calendar;charset=utf-8" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "bemutato-esemeny.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.addEventListener(
  "click",
  (e) => {
    const logo = e.target.closest(".brand"),
      b = e.target.closest("button");
    if (logo) {
      e.preventDefault();
      return go("home");
    }
    if (!b) return;
    e.stopImmediatePropagation();
    captureDraft();
    if (b.hasAttribute("data-weather-refresh")) return weatherView(true);
    if (b.dataset.page) return go(b.dataset.page);
    if (b.dataset.village) return route({ v: b.dataset.village });
    if (b.dataset.chooseVillage)
      return route({ v: b.dataset.chooseVillage }, true);
    if (b.dataset.category) return go(b.dataset.category);
    if (b.dataset.action) return action(b.dataset.action);
    if (b.dataset.item) return detail(+b.dataset.item);
    if (b.dataset.procedure)
      return route({
        procedure: b.dataset.procedure,
        action: null,
        item: null,
      });
    if (b.hasAttribute("data-clear-search")) return route({ q: null }, true);
    if (b.hasAttribute("data-dialog-back")) {
      if (history.state?.app) history.back();
      else route({ action: null, item: null, procedure: null }, true);
      return;
    }
    if (b.classList.contains("close"))
      return route({ action: null, item: null, procedure: null });
    if (b.dataset.save) {
      const id = +b.dataset.save,
        next = saved.includes(id)
          ? saved.filter((x) => x !== id)
          : [...saved, id];
      if (write("codnest-town-saved", next)) {
        saved = next;
        render();
        if ($("#modal").open) {
          restoring = true;
          detail(id);
          restoring = false;
        }
        toast(
          saved.includes(id)
            ? "Mentve a kedvencekhez. Ez nem jelent jelentkezést."
            : "Mentés eltávolítva",
        );
      }
      return;
    }
    if (b.dataset.share || b.hasAttribute("data-share-action"))
      return copyLink();
    if (b.dataset.calendar) return calendar(+b.dataset.calendar);
    if (b.dataset.dropdown) {
      const list = b.parentElement.querySelector(".select-options");
      document.querySelectorAll(".select-options").forEach((x) => {
        if (x !== list) x.hidden = true;
      });
      list.hidden = !list.hidden;
      b.setAttribute("aria-expanded", !list.hidden);
      if (!list.hidden) list.querySelector("button").focus();
      return;
    }
    if (b.dataset.option) {
      const wrap = b.closest(".custom-select"),
        name = b.dataset.option,
        value = b.dataset.value;
      wrap.querySelector("input").value = value;
      wrap.querySelector(".select-trigger span").textContent = value;
      wrap.querySelector(".select-options").hidden = true;
      wrap
        .querySelector(".select-trigger")
        .setAttribute("aria-expanded", "false");
      wrap.querySelector(".select-trigger").focus();
      if (name === "medical-kind") booking.kind = value;
      if (name === "travel-date") {
        transport.date = value;
        route({ date: value }, true);
      }
      return;
    }
    if (b.dataset.bookDate) {
      booking.date = b.dataset.bookDate;
      booking.slot = "";
      medical();
      return;
    }
    if (b.dataset.slot) {
      booking.slot = b.dataset.slot;
      medical();
      return;
    }
    if (b.dataset.setting) {
      transport[b.dataset.setting] = b.dataset.value;
      return route({ [b.dataset.setting]: b.dataset.value }, true);
    }
    if (b.dataset.removeRecord) {
      const key = {
        medical: "codnest-town-bookings",
        office: "codnest-town-office",
        report: "codnest-town-reports",
      }[b.dataset.recordType];
      if (
        key &&
        write(
          key,
          read(key).filter((x) => x.id !== b.dataset.removeRecord),
        )
      ) {
        records();
        toast("Próba törölve.");
      }
      return;
    }
    if (b.id === "notifications")
      open(
        "<h2>Bemutató értesítések</h2>" +
          notice() +
          '<button class="event-line" data-item="115">Fúvószenekari koncert ↗</button>',
      );
  },
  true,
);
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) {
    f.reportValidity();
    return;
  }
  captureDraft();
  const id = "DEMO-" + Date.now().toString(36).toUpperCase(),
    at = new Date().toISOString();
  if (f.id === "medical-form") {
    if (!nextDays().includes(booking.date) || !booking.slot) {
      medical();
      return toast("Válassz jövőbeli napot és időpontot.");
    }
    const save = () =>
      persistRecord("codnest-town-bookings", {
        ...booking,
        name: medicalDraft.name,
        id,
        at,
      });
    if (navigator.locks)
      await navigator.locks.request("codnest-town-bookings", save);
    else save();
  }
  if (f.id === "office-form")
    persistRecord("codnest-town-office", {
      ...officeDraft,
      date: officeDraft.day,
      v: context(),
      id,
      at,
    });
  if (f.id === "report-form")
    persistRecord("codnest-town-reports", {
      ...reportDraft,
      v: context(),
      id,
      at,
    });
});
$("#search").addEventListener("input", (e) => {
  query = e.target.value;
  const p = new URLSearchParams(location.hash.slice(1));
  p.set("page", page);
  p.set("v", village);
  query ? p.set("q", query) : p.delete("q");
  history.replaceState({ app: true }, "", "#" + p.toString());
  render();
});
$("#modal").addEventListener("cancel", (e) => {
  e.preventDefault();
  route({ action: null, item: null, procedure: null });
});
$("#modal").addEventListener("click", (e) => {
  if (e.target === $("#modal"))
    route({ action: null, item: null, procedure: null });
});
$("#modal").addEventListener("close", () => {
  if (modalTrigger?.isConnected) modalTrigger.focus({ preventScroll: true });
});
document.addEventListener("keydown", (e) => {
  const list = e.target.closest(".select-options");
  if (list && ["ArrowDown", "ArrowUp", "Escape"].includes(e.key)) {
    e.preventDefault();
    const options = [...list.querySelectorAll("button")],
      i = options.indexOf(e.target);
    if (e.key === "Escape") {
      list.hidden = true;
      list.parentElement
        .querySelector(".select-trigger")
        .setAttribute("aria-expanded", "false");
      list.parentElement.querySelector(".select-trigger").focus();
    } else
      options[
        (i + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length
      ].focus();
  }
});
window.addEventListener("popstate", applyRoute);
window.addEventListener("hashchange", applyRoute);
window.addEventListener("storage", () => {
  saved = read("codnest-town-saved");
  render();
  if ($("#medical-form")) medical();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && $("#medical-form")) medical();
});
applyRoute();
