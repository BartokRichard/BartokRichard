"use client";
import { useState } from "react";
import { ArrowUpRight, MapPin, Search, Flag } from "lucide-react";
import assets from "../lib/circuits.json";
import cornerData from "../lib/corner-names.json";
import ElevationPanel from "./elevation-panel";

const names: Record<string, string> = {
  australia: "Ausztrália",
  china: "Kína",
  japan: "Japán",
  miami: "Miami",
  canada: "Kanada",
  monaco: "Monaco",
  "barcelona-catalunya": "Barcelona-Catalunya",
  austria: "Ausztria",
  "great-britain": "Nagy-Britannia",
  belgium: "Belgium",
  hungary: "Magyarország",
  netherlands: "Hollandia",
  italy: "Olaszország",
  spain: "Spanyolország",
  azerbaijan: "Azerbajdzsán",
  bahrain: "Malajzia · Sepang",
  singapore: "Szingapúr",
  "united-states": "USA · Austin",
  mexico: "Mexikó",
  brazil: "Brazília",
  "las-vegas": "Las Vegas",
  qatar: "Katar",
  "united-arab-emirates": "Abu Dhabi",
};
const order = [
  "australia",
  "china",
  "japan",
  "miami",
  "canada",
  "monaco",
  "barcelona-catalunya",
  "austria",
  "great-britain",
  "belgium",
  "hungary",
  "netherlands",
  "italy",
  "spain",
  "azerbaijan",
  "bahrain",
  "singapore",
  "united-states",
  "mexico",
  "brazil",
  "las-vegas",
  "qatar",
  "united-arab-emirates",
];
const notices: Record<string, string> = {
  hungary: "A Hungaroring 2026. július 24-én közzétett új hivatalos neveivel.",
  mexico:
    "A Presidencial kanyar számozása eltér a hivatalos 2022-es és 2026-os forrásokban, ezért nem rendeltünk hozzá bizonytalan kanyarszámot.",
  brazil:
    "A nevek a FIA-nál közzétett hivatalos 2025-ös GP médiakit számozott térképét követik. A Ferradura / Laranjinha / Curva do S elhelyezése eltérhet a közismert névsoroktól.",
  "barcelona-catalunya":
    "A jelenlegi 14 kanyaros F1 nyomvonalhoz nem találtunk igazolt friss névjegyzéket; a korábbi 16 kanyaros rajz neveit nem vettük át.",
};
export default function CircuitExplorer({
  initialRaceId,
}: {
  initialRaceId: string;
}) {
  const [slug, setSlug] = useState(
      initialRaceId === "abu-dhabi" ? "united-arab-emirates" : initialRaceId,
    ),
    [search, setSearch] = useState("");
  const circuit =
    (assets.circuits as any[]).find((c) => c.slug === slug) ??
    assets.circuits[0];
  const data = (cornerData as Record<string, any>)[circuit.slug];
  const corners = data.corners.filter((c: any) =>
    ("T" + c.number + " " + (c.name ?? "") + " " + c.complexes.join(" "))
      .toLocaleLowerCase("hu")
      .includes(search.toLocaleLowerCase("hu")),
  );
  function choose(value: string) {
    setSlug(value);
    setSearch("");
  }
  return (
    <div className="track-explorer">
      <div className="track-toolbar">
        <div>
          <span className="eyebrow">A TELJES 2026-OS SZEZON</span>
          <p>23 pálya. Minden kanyar egy helyen.</p>
        </div>
        <label>
          <MapPin size={17} />
          <select
            aria-label="Pálya kiválasztása"
            value={circuit.slug}
            onChange={(e) => choose(e.target.value)}
          >
            {order.map((id) => (
              <option key={id} value={id}>
                {names[id]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="track-chips" aria-label="Pályák gyorsválasztója">
        {order.map((id) => (
          <button
            key={id}
            className={circuit.slug === id ? "selected" : ""}
            aria-pressed={circuit.slug === id}
            onClick={() => choose(id)}
          >
            {names[id]}
          </button>
        ))}
      </div>
      <section
        className="panel track-heading"
        style={{
          backgroundImage: `linear-gradient(90deg,#111a24 10%,#111a24b8 65%,#111a2470),url("${circuit.hero_photo_url}")`,
        }}
      >
        <div>
          <span className="eyebrow">{names[circuit.slug]} · 2026</span>
          <h2>{circuit.circuit_name}</h2>
        </div>
        <div className="track-facts">
          <span>
            <b>{circuit.circuit_length_km.toLocaleString("hu-HU")}</b>km
          </span>
          <span>
            <b>{data.count}</b>kanyar
          </span>
          <span>
            <b>{circuit.laps}</b>kör
          </span>
        </div>
      </section>
      <ElevationPanel key={circuit.slug} circuit={circuit} />
      <div className="track-reference-grid">
        <section className="panel track-map-panel">
          <div className="panel-title">
            <div>
              <span className="eyebrow">HIVATALOS F1 TÉRKÉP</span>
              <h2>A kanyarok helye.</h2>
            </div>
            <Flag size={20} />
          </div>
          <a
            href={circuit.track_map_url}
            target="_blank"
            rel="noreferrer"
            className="official-track-map"
          >
            <img
              src={circuit.track_map_url}
              alt={
                circuit.circuit_name +
                " hivatalos F1 térképe a kanyarok számozásával"
              }
            />
          </a>
          <p>
            A pontos kanyarszámozást ezen a hivatalos térképen követheted.
            Érintsd meg a nagyításhoz.
          </p>
          <a
            className="text-link"
            href={circuit.official_page_url}
            target="_blank"
            rel="noreferrer"
          >
            Hivatalos pályaoldal <ArrowUpRight size={14} />
          </a>
        </section>
        <section className="panel corner-panel">
          <div className="panel-title">
            <div>
              <span className="eyebrow">T1 — T{data.count}</span>
              <h2>Kanyarjegyzék</h2>
            </div>
            <span className="pill">{data.count} kanyar</span>
          </div>
          <p className="corner-note">
            Igazolt hivatalos nevek és kanyarkomplexumok. Ahol nincs ellenőrzött
            aktuális név, a kanyarszám az azonosító.
          </p>
          {notices[circuit.slug] && (
            <p className="corner-note">{notices[circuit.slug]}</p>
          )}
          <label className="corner-search">
            <Search size={16} />
            <input
              aria-label="Kanyar keresése"
              placeholder="Kanyarszám vagy név…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <ol className="corner-list">
            {corners.map((c: any) => (
              <li key={c.number}>
                <b>T{c.number}</b>
                <div>
                  <strong>
                    {c.name ??
                      (c.complexes.length
                        ? c.complexes.join(" / ")
                        : "Nincs igazolt külön név")}
                  </strong>
                  {c.complexes.length > 0 && (
                    <small>
                      {c.name ? c.complexes.join(" / ") + " · " : ""}
                      Kanyarkomplexum része
                    </small>
                  )}
                  {!c.name && !c.complexes.length && (
                    <small>Hivatalos azonosító: T{c.number}</small>
                  )}
                </div>
                {(c.sources[0] ??
                  data.complexes.find((p: any) => p.numbers.includes(c.number))
                    ?.sources[0]) && (
                  <a
                    aria-label={"T" + c.number + " név forrása"}
                    href={
                      c.sources[0] ??
                      data.complexes.find((p: any) =>
                        p.numbers.includes(c.number),
                      )?.sources[0]
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </li>
            ))}
          </ol>
          {!corners.length && (
            <p className="corner-no-results">
              Nincs ilyen kanyar ezen a pályán.
            </p>
          )}
          <details className="track-sources">
            <summary>Névjegyzék forrásai és megjegyzések</summary>
            <div>
              <p>
                Ellenőrizve: 2026. október 10. A név nélküli sor azt jelenti,
                hogy nem találtunk igazolt aktuális külön nevet. A források
                közötti eltéréseknél nem rendelünk bizonytalan nevet egy
                kanyarszámhoz.
              </p>
              {data.sources.map((url: string) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {new URL(url).hostname} · számozás ↗
                </a>
              ))}
              {[
                ...new Set<string>(data.corners.flatMap((c: any) => c.sources)),
              ].map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {new URL(url).hostname} · nevek ↗
                </a>
              ))}
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
