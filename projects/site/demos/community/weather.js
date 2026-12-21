const weatherCache = new Map();
const weatherPlaces = {
  Csíkszentsimon: [46.2581, 25.8858],
  Csatószeg: [46.2419, 25.8978],
};
function weatherLabel(code) {
  if (code === 0) return ["☀", "Derült"];
  if (code < 3) return ["☀", "Részben felhős"];
  if (code === 3) return ["☁", "Borult"];
  if (code === 45 || code === 48) return ["≋", "Ködös"];
  if (code >= 95) return ["ϟ", "Zivatar"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["❄", "Havazás"];
  if ([56, 57, 66, 67].includes(code)) return ["❄", "Ónos csapadék"];
  if (code >= 80) return ["☂", "Zápor"];
  if (code >= 61) return ["☂", "Eső"];
  return ["☂", "Szitálás"];
}
function weatherNumber(n, suffix = "") {
  return Number.isFinite(n) ? Math.round(n) + suffix : "–";
}
async function fetchWeather(place, force = false) {
  let cached = weatherCache.get(place);
  if (!force && cached && Date.now() - cached.at < 15 * 60 * 1000)
    return cached.data;
  const [lat, lon] = weatherPlaces[place];
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max",
    forecast_days: "7",
    timezone: "Europe/Bucharest",
  });
  const controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 12000);
  try {
    let r = await fetch("https://api.open-meteo.com/v1/forecast?" + params, {
      signal: controller.signal,
    });
    if (!r.ok) throw Error("weather");
    let d = await r.json();
    if (!d.current || !d.daily || d.daily.time?.length !== 7)
      throw Error("weather");
    weatherCache.set(place, { at: Date.now(), data: d });
    return d;
  } catch (error) {
    if (cached) {
      return { ...cached.data, stale: true };
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
const originalLocalRender = render;
render = function () {
  originalLocalRender();
  if (page !== "home" || query) return;
  const section = document.createElement("button");
  section.type = "button";
  section.className = "weather-preview";
  section.dataset.action = "weather";
  section.innerHTML =
    '<span class="weather-symbol">☁</span><span><b>Időjárás a községben</b><small>Élő adatok és 7 napos előrejelzés</small></span><strong class="weather-preview-temp">…</strong><span>↗</span>';
  const quick = document.querySelector(".quick");
  quick.after(section);
  const place = context();
  fetchWeather(place)
    .then((d) => {
      if (!section.isConnected || context() !== place) return;
      let [icon, label] = weatherLabel(d.current.weather_code);
      section.querySelector(".weather-symbol").textContent = icon;
      section.querySelector("b").textContent = place + " · " + label;
      section.querySelector("small").textContent =
        (d.stale ? "Korábbi adat · " : "Frissítve: ") +
        d.current.time.replace("T", " ") +
        " · 7 nap";
      section.querySelector(".weather-preview-temp").textContent =
        weatherNumber(d.current.temperature_2m, "°");
    })
    .catch(() => {
      if (section.isConnected) {
        section.querySelector("small").textContent =
          "Az adatok most nem érhetők el · megnyitás az újrapróbáláshoz";
        section.querySelector(".weather-preview-temp").textContent = "–";
      }
    });
};
async function weatherView(force = false) {
  const place = context();
  open(
    `<div id="weather-view"><span class="demo">ÉLŐ IDŐJÁRÁS · ${esc(place)}</span><h2>Milyen időnk lesz?</h2><p class="local-intro" role="status">Az aktuális előrejelzés betöltése…</p></div>`,
  );
  try {
    const d = await fetchWeather(place, force);
    if (!$("#modal").open || !$("#weather-view")) return;
    let [icon, label] = weatherLabel(d.current.weather_code);
    $("#weather-view").innerHTML =
      `<span class="demo">IDŐJÁRÁS · ${esc(place)}</span><h2>Milyen időnk lesz?</h2>${d.stale ? '<p class="notice">A frissítés nem sikerült. Az alábbiak korábbi adatok.</p>' : ""}<div class="weather-now"><span>${icon}</span><div><b>${weatherNumber(d.current.temperature_2m, "°C")}</b><p>${label}</p></div></div><div class="weather-facts"><span>Hőérzet <b>${weatherNumber(d.current.apparent_temperature, "°C")}</b></span><span>Szél <b>${weatherNumber(d.current.wind_speed_10m, " km/h")}</b></span></div><h3>A következő 7 nap</h3><div class="forecast-list">${d.daily.time
        .map((day, n) => {
          let [symbol, description] = weatherLabel(d.daily.weather_code[n]);
          let date = new Date(day + "T12:00:00+02:00");
          return `<div class="forecast-day"><div><b>${n === 0 ? "Ma" : date.toLocaleDateString("hu-HU", { weekday: "long", timeZone: "Europe/Bucharest" })}</b><small>${date.toLocaleDateString("hu-HU", { month: "short", day: "numeric", timeZone: "Europe/Bucharest" })}</small></div><span class="forecast-icon" title="${description}">${symbol}</span><div><strong>${weatherNumber(d.daily.temperature_2m_max[n], "°")}</strong> <span class="temp-low">${weatherNumber(d.daily.temperature_2m_min[n], "°")}</span><small>${description}</small></div><div class="rain-prob">☂ ${weatherNumber(d.daily.precipitation_probability_max[n], "%")}</div></div>`;
        })
        .join(
          "",
        )}</div><p class="weather-credit">Adatidő: ${esc(d.current.time.replace("T", " "))} · helyi idő<br>Forrás: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · Meteorológiai modelladatok és előrejelzés.</p><button class="outline wide" data-weather-refresh>Előrejelzés frissítése ↻</button>`;
  } catch {
    $("#weather-view") &&
      ($("#weather-view").innerHTML =
        `<h2>Az időjárás most nem elérhető</h2><p>Nem sikerült letölteni a friss adatokat. Ellenőrizd az internetkapcsolatot, majd próbáld újra.</p><button class="primary wide" data-weather-refresh>Újrapróbálom ↻</button>`);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b?.dataset.action === "weather") weatherView();
  if (b?.hasAttribute("data-weather-refresh")) weatherView(true);
});
render();

function refreshVisibleWeather() {
  if (document.hidden) return;
  const modalOpen = document.querySelector("#weather-view");
  if (modalOpen) weatherView(true);
  else if (page === "home" && !query) {
    weatherCache.delete(context());
    render();
  }
}
setInterval(refreshVisibleWeather, 15 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshVisibleWeather();
});
window.addEventListener("online", refreshVisibleWeather);
