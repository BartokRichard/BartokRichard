import { demoFetch as fetch } from "../demo-api";
("use client");
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Flag, RefreshCw, Trophy } from "lucide-react";
import snapshot from "../lib/championship-snapshot.json";
import media from "../lib/f1-media.json";
import { teamStyle } from "./driver-picker";
import { DriverPortrait, RacingCar, driverUrl, teamColor } from "./f1-media";
import RaceChart from "./race-chart";
export default function DriverProfile({ id }: { id: string }) {
  const [data, setData] = useState<any>(snapshot),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [compare, setCompare] = useState(
      snapshot.drivers.find((d) => d.id !== id)!.id,
    );
  async function refresh(signal?: AbortSignal) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/championship", { signal });
      if (!response.ok) throw new Error();
      const value: any = await response.json();
      if (!value.drivers?.some((d: any) => d.id === id)) throw new Error();
      setData(value);
      if (value.stale)
        setError(
          "Az adatforrás átmenetileg nem frissül. Az utolsó ellenőrzött eredmények láthatók.",
        );
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setError(
          "A frissítés most nem sikerült. Az utolsó ellenőrzött eredmények láthatók.",
        );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [id]);
  const driver = data.drivers.find((d: any) => d.id === id),
    rival =
      data.drivers.find((d: any) => d.id === compare) ??
      data.drivers.find((d: any) => d.id !== id);
  const imageSource =
    (media.drivers as Record<string, { source: string }>)[id]?.source ??
    media.driverSource;
  return (
    <div
      className="app-shell driver-page"
      data-motion="on"
      style={teamStyle(teamColor(driver.teamId))}
    >
      <header className="topbar">
        <a className="brand" href="#home" aria-label="F1 Tippklub főoldal">
          <span className="brand-mark">//</span>
          <span>
            TIPP<span className="muted">KLUB</span>
            <small>FORMULA 1 · 2026</small>
          </span>
        </a>
        <a className="outline" href="#paddock">
          <ArrowLeft size={15} /> Vissza a rajtrácshoz
        </a>
      </header>
      <main>
        <nav className="driver-breadcrumb" aria-label="Útvonal">
          <a href="#home">Tippklub</a>
          <span>/</span>
          <a href="#paddock">F1 statisztika</a>
          <span>/</span>
          <b>{driver.name}</b>
        </nav>
        <section className="profile-hero">
          <div className="profile-hero-copy">
            <div className="profile-identity">
              <span className="eyebrow">
                <Flag size={14} /> VERSENYZŐI DOSSZIÉ · {data.season}
              </span>
              <span className="profile-team">
                {driver.team} · #{driver.number}
              </span>
              <h1>
                <small>{driver.name.split(" ").slice(0, -1).join(" ")}</small>
                {driver.surname}
              </h1>
              <p>
                {driver.nationality}
                {driver.birthday
                  ? " · Született: " +
                    new Intl.DateTimeFormat("hu-HU", {
                      dateStyle: "long",
                      timeZone: "UTC",
                    }).format(new Date(driver.birthday))
                  : ""}
              </p>
            </div>
            <div className="profile-standing">
              <Trophy size={22} />
              <span>
                <b>P{driver.position}</b> a világbajnokságban
              </span>
              <strong>
                {driver.points}
                <small>VB-PONT</small>
              </strong>
            </div>
          </div>
          <span className="profile-number" aria-hidden="true">
            {driver.number}
          </span>
          <div className="profile-portrait-stage">
            <DriverPortrait key={id} id={id} name={driver.name} priority />
            <a
              className="portrait-credit"
              href={imageSource}
              target="_blank"
              rel="noreferrer"
            >
              Hivatalos portré <ArrowUpRight size={12} />
            </a>
          </div>
        </section>
        <div className="profile-toolbar">
          <div className="data-provenance">
            <span className="live-dot" />
            {data.round}. forduló után · Frissítve:{" "}
            {new Intl.DateTimeFormat("hu-HU", {
              dateStyle: "short",
              timeStyle: "short",
              timeZone: "Europe/Bucharest",
            }).format(new Date(data.updatedAt))}
            <a href={data.sourceUrl} target="_blank" rel="noreferrer">
              Jolpica F1 <ArrowUpRight size={12} />
            </a>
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
        {error && (
          <p className="notice warning" role="status">
            {error}
          </p>
        )}
        <section className="panel driver-detail">
          <div className="driver-metrics">
            {[
              [driver.points, "vb-pont"],
              [driver.wins, "győzelem"],
              [driver.podiums, "dobogó"],
              [driver.frontStarts, "első rajthely"],
              [driver.starts, "futamindulás"],
              [driver.pointsFinishes, "pontszerző futam"],
            ].map(([v, l]) => (
              <div key={l}>
                <b>{v}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
          <RaceChart driver={driver} />
        </section>
        <div className="profile-content">
          <section className="panel season-results">
            <div className="panel-title">
              <div>
                <span className="eyebrow">MINDEN RAJT. MINDEN CÉL.</span>
                <h2>A szezon eredményei.</h2>
              </div>
              <Flag size={22} />
            </div>
            <div className="results-scroll">
              <table>
                <caption>{driver.name} · 2026-os nagydíjeredmények</caption>
                <thead>
                  <tr>
                    <th>FORDULÓ / NAGYDÍJ</th>
                    <th>RAJT</th>
                    <th>CÉL</th>
                    <th>PONT</th>
                  </tr>
                </thead>
                <tbody>
                  {driver.history.map((r: any) => (
                    <tr key={r.round}>
                      <th scope="row">
                        <span>{String(r.round).padStart(2, "0")}</span>
                        <div>
                          {r.name}
                          <small>
                            {new Intl.DateTimeFormat("hu-HU", {
                              month: "short",
                              day: "numeric",
                              timeZone: "UTC",
                            }).format(new Date(r.date))}{" "}
                            · {r.status}
                          </small>
                        </div>
                      </th>
                      <td>{r.grid === 0 ? "Boksz" : r.grid}</td>
                      <td>
                        <b className={r.position <= 3 ? "podium-result" : ""}>
                          {/^\d+$/.test(r.positionText)
                            ? "P" + r.positionText
                            : r.positionText}
                        </b>
                      </td>
                      <td className="result-points">{r.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="results-note">
              A táblázat a nagydíjak végső osztályozását mutatja. A vb-összpont
              a sprinteket és az adatforrásban szereplő korrekciókat is
              tartalmazza; ezért eltérhet a táblázat pontösszegétől.
            </p>
          </section>
          <aside>
            <section className="panel driver-compare">
              <div className="compare-heading">
                <div>
                  <span className="eyebrow">FEJ FEJ MELLETT</span>
                  <h3>
                    {driver.code} <span>vs.</span> {rival.code}
                  </h3>
                </div>
                <select
                  aria-label="Összehasonlítás másik versenyzővel"
                  value={compare}
                  onChange={(e) => setCompare(e.target.value)}
                >
                  {data.drivers
                    .filter((d: any) => d.id !== id)
                    .map((d: any) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </select>
              </div>
              {[
                ["points", "VB-pont"],
                ["wins", "Győzelem"],
                ["podiums", "Dobogó"],
                ["frontStarts", "Első rajthely"],
              ].map(([key, label]) => {
                const total = Math.max(1, driver[key] + rival[key]);
                return (
                  <div className="compare-row" key={key}>
                    <span>{driver[key]}</span>
                    <div>
                      <small>{label}</small>
                      <div className="compare-bars">
                        <i
                          style={{
                            width: (driver[key] / total) * 100 + "%",
                            background: teamColor(driver.teamId),
                          }}
                        />
                        <i
                          style={{
                            width: (rival[key] / total) * 100 + "%",
                            background: teamColor(rival.teamId),
                          }}
                        />
                      </div>
                    </div>
                    <span>{rival[key]}</span>
                  </div>
                );
              })}
              <a className="text-link" href={driverUrl(rival.id)}>
                {rival.name} adatlapja <ArrowUpRight size={14} />
              </a>
            </section>
            <section className="panel profile-car">
              <span className="eyebrow">A LEGUTÓBBI FUTAM CSAPATA</span>
              <h2>{driver.team}</h2>
              <RacingCar team={driver.teamId} name={driver.team} />
              <a
                className="text-link"
                href={media.source}
                target="_blank"
                rel="noreferrer"
              >
                Hivatalos 2026-os autókép <ArrowUpRight size={13} />
              </a>
            </section>
          </aside>
        </div>
        <section className="profile-switcher">
          <label>
            <span className="eyebrow">KÖVETKEZŐ DOSSZIÉ</span>
            <select
              aria-label="Másik versenyző adatlapja"
              value={id}
              onChange={(e) =>
                window.location.assign(driverUrl(e.target.value))
              }
            >
              {data.drivers.map((d: any) => (
                <option value={d.id} key={d.id}>
                  #{d.number} · {d.name}
                </option>
              ))}
            </select>
          </label>
          <a className="outline" href="#paddock">
            <ArrowLeft size={15} /> Összes versenyző
          </a>
        </section>
      </main>
      <footer>F1 Tippklub · 2026 · Közös szenvedélyünk, a verseny.</footer>
    </div>
  );
}
