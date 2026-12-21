import { demoFetch as fetch } from "../demo-api";
("use client");
import { useEffect, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Flag,
  RefreshCw,
  Search,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import snapshot from "../lib/championship-snapshot.json";
import { teamStyle } from "./driver-picker";
import { RacingCar, DriverPortrait, driverUrl } from "./f1-media";
const colors: Record<string, string> = {
  mercedes: "#6fe3c4",
  ferrari: "#ff4545",
  mclaren: "#ff9d43",
  red_bull: "#669bff",
  rb: "#8faaff",
  racing_bulls: "#8faaff",
  alpine: "#ef9dce",
  haas: "#d9dddd",
  audi: "#f0716d",
  williams: "#47bdff",
  aston_martin: "#57b599",
  cadillac: "#b8b6ae",
};
const color = (id: string) => colors[id] ?? "#adc5d9";
const format = (v: number) => v.toLocaleString("hu-HU");
export default function Paddock({
  initialView = "standings",
}: {
  initialView?: string;
}) {
  const [data, setData] = useState<any>(snapshot),
    [view, setView] = useState(initialView),
    [query, setQuery] = useState(""),
    [team, setTeam] = useState("all"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function refresh(signal?: AbortSignal) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/championship", { signal });
      if (!r.ok) throw new Error();
      const d: any = await r.json();
      if (!d.drivers?.length) throw new Error();
      setData(d);
      if (d.stale)
        setError(
          "Az adatforrás átmenetileg nem érhető el. Az utolsó ellenőrzött állapotot mutatjuk.",
        );
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setError(
          "A frissítés most nem sikerült. Az alábbi időpontban letöltött adatok láthatók.",
        );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const timer = setInterval(
      () => {
        if (!document.hidden) void refresh(controller.signal);
      },
      15 * 60 * 1000,
    );
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);
  const leader = data.drivers[0],
    filtered = data.drivers.filter(
      (d: any) =>
        (team === "all" || team === d.teamId) &&
        (d.name + " " + d.code + " " + d.team + " " + d.number)
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
    );
  return (
    <div className="paddock">
      <section className="paddock-hero" style={teamStyle(color(leader.teamId))}>
        <div className="paddock-hero-copy">
          <span className="eyebrow">
            <i /> INSIDE THE GRID · {data.season}
          </span>
          <h2>
            A számok mögött.
            <br />
            <span>A verseny.</span>
          </h2>
          <p>
            A világbajnokság, a csapatok és a versenyzők szezonja. Egyetlen
            rajtrácson.
          </p>
          <div className="paddock-hero-facts">
            <span>
              <b>{data.round}</b> forduló után
            </span>
            <span>
              <b>{data.drivers.length}</b> pontállásban szereplő pilóta
            </span>
            <span>
              <b>{data.constructors.length}</b> csapat
            </span>
          </div>
        </div>
        <a
          className="champion-card"
          href={driverUrl(leader.id)}
          aria-label={leader.name + " statisztikái"}
        >
          <div className="champion-top">
            <span>
              <Trophy size={15} /> A VB ÉLÉN
            </span>
            <span>{leader.team}</span>
          </div>
          <span className="champion-number">{leader.number}</span>
          <RacingCar team={leader.teamId} name={leader.team} />
          <div className="champion-bottom">
            <div>
              <small>{leader.name.split(" ").slice(0, -1).join(" ")}</small>
              <strong>{leader.surname}</strong>
            </div>
            <div>
              <b>{format(leader.points)}</b>
              <small>VB-PONT</small>
            </div>
            <ArrowUpRight size={22} />
          </div>
        </a>
      </section>
      <div className="paddock-controls">
        <div className="segment-control" aria-label="F1 statisztikák nézete">
          {[
            ["standings", "VB-pontállás", Trophy],
            ["drivers", "Versenyzők", Flag],
            ["teams", "Csapatok", Users],
          ].map(([id, label, Icon]: any) => (
            <button
              key={id}
              className={view === id ? "selected" : ""}
              aria-pressed={view === id}
              onClick={() => setView(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        <button
          className="outline"
          disabled={busy}
          onClick={() => void refresh()}
        >
          <RefreshCw size={14} className={busy ? "spin" : ""} />
          {busy ? "Frissítés…" : "Frissítés"}
        </button>
      </div>
      <div className="data-provenance">
        <span className="live-dot" />
        {data.round}. forduló utáni állapot · Letöltve:{" "}
        {new Intl.DateTimeFormat("hu-HU", {
          dateStyle: "short",
          timeStyle: "short",
          timeZone: "Europe/Bucharest",
        }).format(new Date(data.updatedAt))}
        <a href={data.sourceUrl} target="_blank" rel="noreferrer">
          Jolpica F1 <ArrowUpRight size={12} />
        </a>
      </div>
      {error && (
        <p role="status" className="notice warning">
          {error}
        </p>
      )}
      {view === "standings" && (
        <div className="championship-grid">
          <section className="panel world-standings">
            <div className="panel-title">
              <div>
                <span className="eyebrow">PILÓTÁK VILÁGBAJNOKSÁGA</span>
                <h2>Minden pont számít.</h2>
              </div>
              <Trophy className="gold" size={22} />
            </div>
            <div className="world-table-head">
              <span># / VERSENYZŐ</span>
              <span>GYŐZELEM</span>
              <span>PONT</span>
            </div>
            {data.drivers.map((d: any, i: number) => (
              <a
                key={d.id}
                className="world-row"
                style={
                  {
                    ...teamStyle(color(d.teamId)),
                    "--order": Math.min(i, 10),
                  } as CSSProperties
                }
                href={driverUrl(d.id)}
              >
                <span className="world-rank">{d.position}</span>
                <span className="world-driver">
                  <strong>{d.name}</strong>
                  <small>{d.team}</small>
                  <span className="world-points-track">
                    <i
                      style={{
                        width:
                          (d.points / Math.max(1, leader.points)) * 100 + "%",
                      }}
                    />
                  </span>
                </span>
                <span className="world-wins">{d.wins}</span>
                <b>{format(d.points)}</b>
                <ChevronRight size={15} />
              </a>
            ))}
          </section>
          <aside>
            <section className="panel constructor-mini">
              <div className="panel-title">
                <div>
                  <span className="eyebrow">KONSTRUKTŐRÖK</span>
                  <h2>A csapatverseny.</h2>
                </div>
                <Users size={20} />
              </div>
              {data.constructors.map((t: any) => (
                <button
                  className="constructor-row"
                  key={t.id}
                  style={teamStyle(color(t.id))}
                  onClick={() => {
                    setTeam(t.id);
                    setView("drivers");
                  }}
                >
                  <span>{t.position}</span>
                  <div>
                    <strong>{t.name}</strong>
                    <div className="constructor-bar">
                      <i
                        style={{
                          width:
                            (t.points /
                              Math.max(1, data.constructors[0].points)) *
                              100 +
                            "%",
                        }}
                      />
                    </div>
                  </div>
                  <b>{format(t.points)}</b>
                </button>
              ))}
            </section>
            <div className="panel compact-note">
              <Zap size={24} className="gold" />
              <h3>A teljes szezon képe.</h3>
              <p>
                A vb-pontok a sprinteket és az adatforrásban szereplő
                módosításokat is tartalmazzák. A versenyzők részletes grafikonja
                a nagydíjak eredményeit követi.
              </p>
              <a
                className="text-link"
                target="_blank"
                rel="noreferrer"
                href="https://www.formula1.com/en/results/2026/drivers"
              >
                Hivatalos F1-pontállás <ArrowUpRight size={14} />
              </a>
            </div>
          </aside>
        </div>
      )}
      {view === "drivers" && (
        <>
          <div className="driver-filters">
            <label className="corner-search">
              <Search size={16} />
              <input
                aria-label="Versenyző keresése"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Versenyző, csapat, rajtszám…"
              />
            </label>
            <select
              aria-label="Csapatszűrő"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
            >
              <option value="all">Összes csapat</option>
              {data.constructors.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="driver-deck">
            {filtered.map((d: any) => (
              <a
                className="driver-card"
                key={d.id}
                style={teamStyle(color(d.teamId))}
                href={driverUrl(d.id)}
              >
                <span className="driver-card-top">
                  <span>{d.team}</span>
                  <b>P{d.position}</b>
                </span>
                <DriverPortrait id={d.id} name={d.name} />
                <span className="driver-card-number">{d.number}</span>
                <span className="driver-card-name">
                  <small>{d.name.split(" ").slice(0, -1).join(" ")}</small>
                  <strong>{d.surname}</strong>
                </span>
                <span className="driver-card-bottom">
                  <b>
                    {format(d.points)} <small>pont</small>
                  </b>
                  <span>
                    {d.wins} győzelem <ArrowUpRight size={15} />
                  </span>
                </span>
              </a>
            ))}
          </div>
          {!filtered.length && (
            <p className="picker-empty">
              Nincs a keresésnek megfelelő versenyző.
            </p>
          )}
        </>
      )}
      {view === "teams" && (
        <div className="team-deck">
          {data.constructors.map((t: any) => (
            <article
              className="panel team-card"
              key={t.id}
              style={teamStyle(color(t.id))}
            >
              <div className="team-card-header">
                <span className="eyebrow">KONSTRUKTŐRI VB · P{t.position}</span>
                <b>
                  {format(t.points)}
                  <small>pont</small>
                </b>
              </div>
              <h2>{t.name}</h2>
              <RacingCar team={t.id} name={t.name} />
              <div className="team-card-facts">
                <span>
                  <b>{t.wins}</b> győzelem
                </span>
                <span>{t.nationality}</span>
              </div>
              <div className="team-pilots">
                {data.drivers
                  .filter((d: any) => d.teamId === t.id)
                  .map((d: any) => (
                    <a key={d.id} href={driverUrl(d.id)}>
                      <span>#{d.number}</span>
                      <strong>{d.name}</strong>
                      <b>{d.points}</b>
                      <ArrowUpRight size={14} />
                    </a>
                  ))}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="paddock-footnote">
        Autóképek és portrék:{" "}
        <a
          href="https://www.formula1.com/en/teams"
          target="_blank"
          rel="noreferrer"
        >
          Formula 1
        </a>
        ,{" "}
        <a
          href="https://www.yukitsunoda.com/profile/"
          target="_blank"
          rel="noreferrer"
        >
          Yuki Tsunoda
        </a>
        . Eredmények:{" "}
        <a
          href="https://github.com/jolpica/jolpica-f1"
          target="_blank"
          rel="noreferrer"
        >
          Jolpica F1
        </a>{" "}
        · 15 percenként ellenőrzött adatok, nem élő időmérés. A csapat a
        legutóbbi elérhető futameredmény szerinti csapat. A tippjáték saját
        tabelláját az Áttekintésben találod.
      </p>
    </div>
  );
}
