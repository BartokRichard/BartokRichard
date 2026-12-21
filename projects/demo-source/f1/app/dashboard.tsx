import { demoFetch as fetch } from "../demo-api";
("use client");
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Flag,
  Timer,
  Trophy,
  Check,
  CheckCircle2,
  Lock,
  LayoutDashboard,
  CalendarDays,
  MapPin,
  Users,
  SlidersHorizontal,
  RefreshCw,
  LogIn,
  LogOut,
  Copy,
  Download,
  X,
  Plus,
  Info,
  Save,
  Menu,
  ChartNoAxesCombined,
} from "lucide-react";
import assets from "../lib/circuits.json";
import AccountPanel from "./account-panel";
import CircuitExplorer from "./circuit-explorer";
import DriverPicker, { numbers, teamStyle } from "./driver-picker";
import Paddock from "./paddock";
import WeekendSchedule from "./weekend-schedule";
import { TipScore, ScoreLegend } from "./tip-score";
import {
  drivers,
  groups,
  emptyPrediction,
  scorePrediction,
} from "../lib/scoring.mjs";
type Data = any;
const groupNames: Record<string, string> = {
  qualifying: "Időmérő",
  race: "Futam",
  sprintQualifying: "Sprintidőmérő",
  sprint: "Sprint",
};
const tabs = [
  ["overview", "Áttekintés", LayoutDashboard],
  ["picks", "Saját tipp", Flag],
  ["community", "Közös tippek", Users],
  ["players", "Játékosok", Users],
  ["weekend", "Hétvége", Timer],
  ["calendar", "Versenynaptár", CalendarDays],
  ["circuits", "Pályák", MapPin],
  ["paddock", "F1 statisztika", ChartNoAxesCombined],
  ["rules", "Pontozás", Info],
] as const;
function circuitFor(id: string) {
  return (assets.circuits as any[]).find(
    (c) => c.slug === (id === "abu-dhabi" ? "united-arab-emirates" : id),
  );
}
function date(value: string, time = false) {
  return new Intl.DateTimeFormat("hu-HU", {
    timeZone: "Europe/Bucharest",
    month: "short",
    day: "numeric",
    ...(time
      ? { hour: "2-digit", minute: "2-digit", timeZoneName: "short" as const }
      : {}),
  }).format(new Date(value));
}
function Driver({
  name,
  emptyLabel = "Még nincs tipp",
}: {
  name: string;
  emptyLabel?: string;
}) {
  const d = drivers.find((d) => d[0] === name);
  return (
    <span className="driver team-driver" style={teamStyle(d?.[3] ?? "#555")}>
      <i style={{ background: d?.[3] ?? "#555" }} />
      <span>
        {name || <span className="muted">{emptyLabel}</span>}
        {d && <small>{d[2]}</small>}
      </span>
      {d && <em>#{numbers[d[0]]}</em>}
    </span>
  );
}
function Avatar({ p, size = "" }: { p: Data; size?: string }) {
  return (
    <span
      className={"avatar " + size}
      style={{
        color: p.color,
        background: p.color + "16",
        borderColor: p.color + "45",
      }}
    >
      {p.name.slice(0, 1)}
    </span>
  );
}
function PicksForm({
  data,
  setData,
  sprint,
  disabled = false,
  evaluation,
}: {
  data: Data;
  setData: (v: Data) => void;
  sprint: boolean;
  disabled?: boolean;
  evaluation?: Data;
}) {
  const scored: Data = evaluation
    ? scorePrediction(data, evaluation, sprint)
    : null;
  return (
    <div className="picks-form">
      {scored && (
        <>
          {scored.scored > 0 && (
            <div className="score-form-summary">
              <span>
                A tipped eddigi pontjai
                <small>Csak a már rögzített eredmények alapján.</small>
              </span>
              <strong>
                {scored.total} <small>/ {scored.max} pont</small>
              </strong>
            </div>
          )}
          <ScoreLegend />
        </>
      )}
      <label className="pole-input">
        <span>
          <Timer size={17} /> Pole köridő <small>Legfeljebb 10 pont</small>
        </span>
        <input
          aria-label="Pole köridő"
          disabled={disabled}
          placeholder="1.31.374"
          inputMode="decimal"
          value={data.pole ?? ""}
          onChange={(e) => setData({ ...data, pole: e.target.value })}
        />
        <em>1:31.374 vagy 1.31.374 · perc, másodperc, ezredmásodperc</em>
        {scored && (
          <TipScore points={scored.parts.pole} pole hasTip={!!data.pole} />
        )}
      </label>
      {groups
        .filter((g) => sprint || !g.startsWith("sprint"))
        .map((g) => {
          const parts = scored?.parts[g],
            evaluated = parts?.some((v: Data) => v !== null);
          return (
            <fieldset key={g}>
              <legend>
                {groupNames[g]}{" "}
                {evaluated ? (
                  <span className="score-group-total">
                    {parts.reduce((sum: number, v: Data) => sum + (v ?? 0), 0)}{" "}
                    / 12 pont<small>5 + 4 + 3</small>
                  </span>
                ) : (
                  <small>5 + 4 + 3 pont</small>
                )}
              </legend>
              <div className="podium-fields">
                {[0, 1, 2].map((i) => (
                  <div className="podium-slot" key={i}>
                    <b className={"position p" + i}>{i + 1}</b>
                    <div className="pick-driver-evaluation">
                      <DriverPicker
                        label={groupNames[g] + " " + (i + 1) + ". hely"}
                        disabled={disabled}
                        value={data[g]?.[i] ?? ""}
                        unavailable={(data[g] ?? []).filter(
                          (_: string, n: number) => n !== i,
                        )}
                        onChange={(value) => {
                          const v = [...(data[g] ?? ["", "", ""])];
                          v[i] = value;
                          setData({ ...data, [g]: v });
                        }}
                      />
                      {scored && (
                        <TipScore
                          points={parts?.[i]}
                          index={i}
                          hasTip={!!data[g]?.[i]}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          );
        })}
    </div>
  );
}
export default function Dashboard({ initial }: { initial: Data }) {
  useEffect(() => {
    if (location.hash === "#paddock") setTab("paddock");
  }, []);
  const [game, setGame] = useState(initial),
    [tab, setTab] = useState("overview"),
    [raceId, setRaceId] = useState(
      initial.races.find(
        (r: Data) =>
          new Date(r.date + "T23:59:59Z").getTime() >
          Date.parse(initial.serverTime),
      )?.id ?? initial.races.at(-1).id,
    );
  const [now, setNow] = useState(Date.parse(initial.serverTime)),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState<{ text: string; error?: boolean } | null>(
      null,
    ),
    [draft, setDraft] = useState<Data>(emptyPrediction(true)),
    [resultDraft, setResultDraft] = useState<Data>(emptyPrediction(true));
  const [profileId, setProfileId] = useState(initial.players[0].id),
    [showPassword, setShowPassword] = useState(false);
  const [joinCode, setJoinCode] = useState(""),
    [invite, setInvite] = useState<Data>(null),
    [showJoin, setShowJoin] = useState(false),
    [onlineNote, setOnlineNote] = useState(""),
    [resultSource, setResultSource] = useState("Kézi eredmény"),
    [deadline, setDeadline] = useState(""),
    [dirty, setDirty] = useState(false),
    [resultDirty, setResultDirty] = useState(false);
  const race = game.races.find((r: Data) => r.id === raceId) ?? game.races[0],
    circuit = circuitFor(race.id),
    myPlayer = game.players.find((p: Data) => p.id === game.myPlayer),
    mine = race.predictions.find((p: Data) => p.playerId === game.myPlayer),
    locked = !race.deadline || now >= Date.parse(race.deadline);
  const max = race.sprint ? 58 : 34,
    hasResult = groups.some((g) => !!race.result[g]?.[0]) || !!race.result.pole,
    active = game.races.filter((r: Data) => r.result.race?.[0]).length;
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(
        ".tab-view .panel,.race-tile,.discovery-card,.driver-card",
      )
      .forEach((el) => {
        el.classList.add("reveal-ready");
        observer.observe(el);
      });
    return () => observer.disconnect();
  }, [tab]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    setDraft(structuredClone(mine?.data ?? emptyPrediction(race.sprint)));
    setResultDraft(structuredClone(race.result));
    setResultSource(race.resultSource);
    setOnlineNote("");
    setDirty(false);
    setResultDirty(false);
    const dt = new Date(race.practice1);
    setDeadline(
      new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16),
    );
  }, [raceId, game.myPlayer]);
  useEffect(() => {
    const t = setInterval(() => {
      if (!dirty && !resultDirty && !document.hidden) reload().catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, [dirty, resultDirty]);
  useEffect(() => {
    if (!dirty)
      setDraft(structuredClone(mine?.data ?? emptyPrediction(race.sprint)));
  }, [mine?.updatedAt]);
  useEffect(() => {
    if (!resultDirty) setResultDraft(structuredClone(race.result));
  }, [race.resultUpdated]);
  useEffect(() => {
    if (!dirty && !resultDirty) return;
    const before = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", before);
    return () => window.removeEventListener("beforeunload", before);
  }, [dirty, resultDirty]);
  async function logout() {
    setToast({
      text: "Ez egy helyi bemutató. A fenti Alaphelyzet gombbal kezdhetsz új játékot.",
    });
  }
  async function reload() {
    const r = await fetch("/api/game", { cache: "no-store" }),
      d: Data = await r.json();
    if (!r.ok) throw new Error(d.error);
    setGame(d);
    return d;
  }
  async function act(body: Data, message: string) {
    setBusy(true);
    try {
      const r = await fetch("/api/game", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
        d: Data = await r.json();
      if (!r.ok) throw new Error(d.error);
      await reload();
      setToast({ text: message });
      return d;
    } catch (e) {
      setToast({
        text: e instanceof Error ? e.message : "A művelet sikertelen.",
        error: true,
      });
      return null;
    } finally {
      setBusy(false);
    }
  }
  function switchTab(next: string) {
    if (
      (dirty || resultDirty) &&
      !window.confirm(
        "Vannak nem mentett módosításaid. Elhagyod ezt az oldalt?",
      )
    )
      return;
    setDirty(false);
    setResultDirty(false);
    setTab(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function chooseRace(id: string) {
    if (id === raceId) return;
    if (
      (dirty || resultDirty) &&
      !window.confirm("Vannak nem mentett módosításaid. Másik versenyre lépsz?")
    )
      return;
    setRaceId(id);
  }
  const remaining = Math.max(0, Date.parse(race.deadline) - now),
    countdown = locked
      ? "Tippadás lezárva"
      : `${Math.floor(remaining / 86400000)}n ${String(Math.floor(remaining / 3600000) % 24).padStart(2, "0")}ó ${String(Math.floor(remaining / 60000) % 60).padStart(2, "0")}p`;
  const changeDraft = (d: Data) => {
      setDraft(d);
      setDirty(true);
    },
    changeResult = (d: Data) => {
      setResultDraft(d);
      setResultDirty(true);
      setResultSource("Kézi eredmény");
    };
  const csvDownload = () => {
    const rows = [
      [
        "Verseny",
        "Játékos",
        "Pont",
        "Excel eredeti pont",
        "Pole köridő",
        ...groups.flatMap((g) => [1, 2, 3].map((i) => groupNames[g] + " " + i)),
      ],
      ...game.races.flatMap((r: Data) =>
        r.predictions.map((p: Data) => [
          r.name,
          game.players.find((v: Data) => v.id === p.playerId).name,
          p.score.total,
          p.excelScore,
          p.data.pole,
          ...groups.flatMap((g) => p.data[g] ?? []),
        ]),
      ),
    ];
    const quote = (v: Data) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const blob = new Blob(
      ["\uFEFF" + rows.map((r: Data[]) => r.map(quote).join(";")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "F1-Tippklub-2026.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  function raceSelect() {
    return (
      <label className="race-select">
        <span>Verseny</span>
        <select
          aria-label="Verseny kiválasztása"
          value={raceId}
          onChange={(e) => chooseRace(e.target.value)}
        >
          {game.races.map((r: Data) => (
            <option key={r.id} value={r.id}>
              {String(r.round).padStart(2, "0")} · {r.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function leaderboard(full = false) {
    return (
      <div className={"panel leaderboard " + (full ? "full" : "")}>
        <div className="panel-title">
          <div>
            <span className="eyebrow">A MI BAJNOKSÁGUNK</span>
            <h2>Tabella</h2>
          </div>
          <Trophy size={22} className="gold" />
        </div>
        <div className="leader-head">
          <span>Játékos</span>
          <span>Összpont</span>
        </div>
        {game.standings.map((p: Data, i: number) => (
          <div
            className={"leader-row " + (p.id === game.myPlayer ? "is-me" : "")}
            key={p.id}
          >
            <span className="rank">
              {i + 1}
              <small>{i === 0 ? "◆" : ""}</small>
            </span>
            <Avatar p={p} />
            <div className="leader-name">
              <strong>
                {p.name} {p.id === game.myPlayer && <em>TE</em>}
              </strong>
              <div className="score-track">
                <i
                  style={{
                    width:
                      (p.total / (game.standings[0].total || 1)) * 100 + "%",
                    background: p.color,
                  }}
                />
              </div>
            </div>
            <b className="leader-score">
              {p.total}
              <small>pont</small>
            </b>
          </div>
        ))}
        <div className="panel-foot">
          <span>{active} lezajlott futam</span>
          <button onClick={() => switchTab("rules")}>
            Pontozás <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    );
  }
  function community(r = race, list = game.players) {
    return (
      <div className="community-grid">
        {list.map((p: Data) => {
          const prediction = r.predictions.find(
            (v: Data) => v.playerId === p.id,
          );
          return (
            <article
              className={
                "panel prediction-card " +
                (p.id === game.myPlayer ? "is-me" : "")
              }
              key={p.id}
            >
              <div className="player-heading">
                <Avatar p={p} />
                <div>
                  <h3>{p.name}</h3>
                  <small>
                    {p.id === game.myPlayer ? "A saját tipped" : "Közös tippek"}
                  </small>
                </div>
                <b>
                  {prediction.score.total}
                  <small>pont</small>
                </b>
              </div>
              <div className="lap-time">
                <span>Pole köridő</span>
                <b>{prediction.data.pole || "—"}</b>
                <TipScore
                  points={prediction.score.parts.pole}
                  pole
                  hasTip={!!prediction.data.pole}
                />
              </div>
              {groups
                .filter((g) => r.sprint || !g.startsWith("sprint"))
                .map((g) => (
                  <div className="mini-podium" key={g}>
                    <span className="eyebrow">{groupNames[g]}</span>
                    {[0, 1, 2].map((i) => (
                      <div key={i}>
                        <span className={"small-position p" + i}>{i + 1}</span>
                        <Driver name={prediction.data[g]?.[i]} />
                        <TipScore
                          points={prediction.score.parts[g]?.[i]}
                          index={i}
                          hasTip={!!prediction.data[g]?.[i]}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              <small className="update-time">
                {prediction.updatedAt
                  ? "Mentve: " + date(prediction.updatedAt, true)
                  : "Még nincs mentett tipp"}
              </small>
            </article>
          );
        })}
      </div>
    );
  }
  return (
    <div className="app-shell" data-motion="on">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="F1 Tippklub főoldal">
          <span className="brand-mark">//</span>
          <span>
            TIPP<span className="muted">KLUB</span>
            <small>FORMULA 1 · 2026</small>
          </span>
        </a>
        <div className="season-pill">
          <i /> 2026-OS SZEZON
        </div>
        <div className="account">
          {myPlayer && <Avatar p={myPlayer} size="tiny" />}
          <span>
            {myPlayer?.name ??
              (game.user ? "Saját profil" : "A közös rajtrács")}
          </span>
          {game.user ? (
            <button
              className="icon-button"
              title="Kijelentkezés"
              onClick={logout}
            >
              <LogOut size={18} />
            </button>
          ) : (
            <button className="login-button" onClick={() => switchTab("picks")}>
              <LogIn size={15} />
              <span>Belépés</span>
            </button>
          )}
        </div>
      </header>
      <nav className="desktop-nav">
        {tabs.map(([id, label, Icon]) => (
          <button
            key={id}
            className={tab === id ? "selected" : ""}
            onClick={() => switchTab(id)}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
        {game.user?.admin && (
          <button
            className={tab === "admin" ? "selected" : ""}
            onClick={() => switchTab("admin")}
          >
            <SlidersHorizontal size={16} />
            Eredmények
          </button>
        )}
        <button
          className="share-button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.origin);
              setToast({ text: "A webapp linkjét a vágólapra másoltam." });
            } catch {
              setToast({ text: location.origin });
            }
          }}
        >
          <Copy size={15} /> Link másolása
        </button>
      </nav>
      <main>
        <div className="tab-view" key={tab}>
          {tab === "overview" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">A MI RAJTRÁCSUNK.</span>
                  <h1>Versenyben vagyunk.</h1>
                </div>
                <span className="live-status">
                  <i /> Demóadatok{" "}
                  <button
                    aria-label="Adatok frissítése"
                    onClick={async () => {
                      try {
                        await reload();
                        setToast({ text: "A tippek és pontok frissültek." });
                      } catch (e) {
                        setToast({ text: String(e), error: true });
                      }
                    }}
                  >
                    <RefreshCw size={14} />
                  </button>
                </span>
              </div>
              <section
                className="race-hero"
                style={{
                  backgroundImage: `linear-gradient(90deg,rgba(13,17,23,.97) 2%,rgba(13,17,23,.72) 48%,rgba(13,17,23,.12)),url("${circuit?.hero_photo_url ?? ""}")`,
                }}
              >
                <div className="hero-copy">
                  <div className="hero-kicker">
                    <span className="round">
                      {String(race.round).padStart(2, "0")}
                    </span>
                    <span>
                      {locked
                        ? "KIVÁLASZTOTT HÉTVÉGE"
                        : "A KÖVETKEZŐ HÉTVÉGÉNK"}
                      <b>{date(race.date)} · 2026</b>
                    </span>
                    {race.sprint && <em>SPRINT</em>}
                  </div>
                  <h2>
                    {race.name}
                    <span>Nagydíj.</span>
                  </h2>
                  <p>
                    <MapPin size={16} />
                    {race.circuit}
                  </p>
                  <div className="hero-actions">
                    <button
                      className="primary"
                      onClick={() => switchTab(locked ? "community" : "picks")}
                    >
                      {locked ? "Tippek megtekintése" : "Irány a saját tippem"}
                      <ArrowUpRight size={18} />
                    </button>
                    <button
                      className="outline"
                      onClick={() => switchTab("circuits")}
                    >
                      Pályainfó <ArrowRight size={16} />
                    </button>
                  </div>
                  <div className="countdown">
                    <Timer size={16} />
                    <span>
                      {countdown}
                      <small>
                        {locked
                          ? "Mindenki tippje olvasható"
                          : "Tippzárás: " + date(race.deadline, true)}
                      </small>
                    </span>
                  </div>
                </div>
                <div className="hero-circuit">
                  <span className="eyebrow">{race.circuit.toUpperCase()}</span>
                  {circuit?.track_map_url && (
                    <img
                      src={circuit.track_map_url}
                      alt={race.circuit + " hivatalos 2026 pályarajza"}
                    />
                  )}
                  <div className="circuit-stats">
                    <div>
                      <b>{circuit?.circuit_length_km ?? "—"}</b>
                      <span>kilométer</span>
                    </div>
                    <div>
                      <b>{circuit?.corners ?? "—"}</b>
                      <span>kanyar</span>
                    </div>
                    <div>
                      <b>{circuit?.laps ?? "—"}</b>
                      <span>kör</span>
                    </div>
                  </div>
                  <a
                    href={circuit?.official_page_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Hivatalos F1 pályarajz <ArrowUpRight size={13} />
                  </a>
                </div>
              </section>
              <WeekendSchedule race={race} now={now} selector={raceSelect()} />
              <div className="stat-strip">
                <div>
                  <Users size={19} />
                  <span>
                    <b>4</b> játékos
                  </span>
                  <small>Egy közös bajnokság</small>
                </div>
                <div>
                  <Flag size={19} />
                  <span>
                    <b>{active}</b> lezajlott futam
                  </span>
                  <small>
                    {game.races.length - active} hétvége még hátravan
                  </small>
                </div>
                <div>
                  <Trophy size={19} />
                  <span>
                    <b>{game.standings[0]?.total ?? 0}</b> pont az élen
                  </span>
                  <small>{game.standings[0]?.name} vezeti a tabellát</small>
                </div>
                <div>
                  <Timer size={19} />
                  <span>
                    <b>{max}</b> pont a hétvégén
                  </span>
                  <small>
                    {race.sprint
                      ? "Sprinttel együtt"
                      : "Pole, időmérő és futam"}
                  </small>
                </div>
              </div>
              <section
                className="discovery-grid"
                aria-label="Fedezd fel a szezont"
              >
                <button
                  className="discovery-card"
                  onClick={() => switchTab("paddock")}
                >
                  <span className="discovery-icon">
                    <ChartNoAxesCombined size={24} />
                  </span>
                  <span>
                    <small>AZ IGAZI VB-VERSENY</small>
                    <strong>A rajtrács számokban.</strong>
                    <em>VB-tabella · pilóták · csapatok</em>
                  </span>
                  <ArrowUpRight size={20} />
                </button>
                <button
                  className="discovery-card track-discovery"
                  onClick={() => switchTab("circuits")}
                >
                  <span className="discovery-icon">
                    <MapPin size={24} />
                  </span>
                  <span>
                    <small>MINDEN KANYAR EGY TÖRTÉNET</small>
                    <strong>Érezd a pálya ritmusát.</strong>
                    <em>23 pálya · magasságprofil · körbejárás</em>
                  </span>
                  <ArrowUpRight size={20} />
                </button>
              </section>
              <div className="dashboard-grid">
                {leaderboard()}
                <div className="panel weekend-panel">
                  <div className="panel-title">
                    <div>
                      <span className="eyebrow">A HÉTVÉGE TIPPJEI</span>
                      <h2>Mindenki a rajtrácson.</h2>
                    </div>
                    <span className="pill">{race.name}</span>
                  </div>
                  <div className="weekend-players">
                    {game.players.map((p: Data) => {
                      const v = race.predictions.find(
                          (v: Data) => v.playerId === p.id,
                        ),
                        complete =
                          !!v.data.pole &&
                          groups
                            .filter(
                              (g) => race.sprint || !g.startsWith("sprint"),
                            )
                            .every(
                              (g) =>
                                v.data[g]?.length === 3 &&
                                v.data[g].every(Boolean),
                            );
                      return (
                        <div key={p.id}>
                          <Avatar p={p} />
                          <b>{p.name}</b>
                          <small className={complete ? "green" : ""}>
                            {complete ? (
                              <>
                                <CheckCircle2 size={13} />
                                Tipp elmentve
                              </>
                            ) : (
                              <>
                                <Timer size={13} />
                                Tipp készül
                              </>
                            )}
                          </small>
                        </div>
                      );
                    })}
                  </div>
                  <div className="weekend-banner">
                    <Flag size={22} />
                    <div>
                      <b>
                        {myPlayer
                          ? "A saját versenyed itt kezdődik."
                          : "Négy játékos. Egy közös verseny."}
                      </b>
                      <p>
                        {locked
                          ? "Nézd meg, ki mennyi pontot szerzett ezen a hétvégén."
                          : "A tippek a zárásig módosíthatók. A többiekét bármikor megnézheted."}
                      </p>
                    </div>
                    <button
                      className="icon-button"
                      aria-label="Közös tippek megnyitása"
                      onClick={() => switchTab("community")}
                    >
                      <ArrowUpRight />
                    </button>
                  </div>
                  <button
                    className="text-link"
                    onClick={() => switchTab("community")}
                  >
                    Összes tipp összehasonlítása <ArrowRight size={16} />
                  </button>
                </div>
              </div>
              <div className="section-title">
                <div>
                  <span className="eyebrow">A SZEZON FOLYTATÓDIK</span>
                  <h2>Következő állomások</h2>
                </div>
                <button
                  className="text-link"
                  onClick={() => switchTab("calendar")}
                >
                  Teljes naptár <ArrowRight size={15} />
                </button>
              </div>
              <div className="next-races">
                {game.races
                  .filter(
                    (r: Data) =>
                      new Date(r.date + "T23:59:59Z").getTime() > now,
                  )
                  .slice(0, 4)
                  .map((r: Data) => (
                    <button
                      key={r.id}
                      className={
                        "race-tile " + (r.id === raceId ? "current" : "")
                      }
                      onClick={() => chooseRace(r.id)}
                    >
                      <span className="tile-top">
                        {String(r.round).padStart(2, "0")} / 2026
                        <small>{date(r.date)}</small>
                      </span>
                      {circuitFor(r.id)?.outline_assets?.[0]?.url && (
                        <img
                          src={circuitFor(r.id)?.outline_assets[0].url}
                          alt=""
                        />
                      )}
                      <b>{r.name}</b>
                      <span>
                        {r.circuit}
                        <ChevronRight size={15} />
                      </span>
                    </button>
                  ))}
              </div>
            </>
          )}
          {tab !== "overview" && (
            <div className="page-heading">
              <div>
                <span className="eyebrow">F1 TIPP KLUB · 2026</span>
                <h1>
                  {tab === "admin"
                    ? "A játék irányítása."
                    : tabs.find((t) => t[0] === tab)?.[1] + "."}
                </h1>
              </div>
              {["picks", "community", "admin"].includes(tab) && raceSelect()}
            </div>
          )}
          {tab === "picks" && (
            <div className="form-layout">
              <section className="panel editor-panel">
                <div className="panel-title">
                  <div>
                    <span className="eyebrow">
                      {race.name.toUpperCase()} ·{" "}
                      {race.sprint ? "SPRINT HÉTVÉGE" : "VERSENYHÉTVÉGE"}
                    </span>
                    <h2>
                      {myPlayer ? myPlayer.name + " tippje" : "A saját tipped"}
                    </h2>
                  </div>
                  {myPlayer && <Avatar p={myPlayer} />}
                </div>
                {!game.user ? (
                  <AccountPanel players={game.players} onDone={reload} />
                ) : game.user.mustChangePassword ? (
                  <AccountPanel players={game.players} change onDone={reload} />
                ) : !myPlayer ? (
                  <div className="connect-panel">
                    <Users size={34} />
                    <h3>Kapcsold össze a játékosodat.</h3>
                    <p>
                      A meghívókód egyetlen játékost kapcsol a fiókodhoz. Ezután
                      csak a saját tippjeidet szerkesztheted.
                    </p>
                    {game.user.admin && (
                      <div className="owner-picks">
                        {game.players
                          .filter((p: Data) => !p.claimed)
                          .map((p: Data) => (
                            <button
                              key={p.id}
                              className="outline"
                              disabled={busy}
                              onClick={() =>
                                act(
                                  { action: "claim-owner", playerId: p.id },
                                  p.name + " összekapcsolva a fiókoddal.",
                                )
                              }
                            >
                              {p.name} vagyok
                            </button>
                          ))}
                      </div>
                    )}
                    <div className="join-input">
                      <input
                        aria-label="Meghívókód"
                        placeholder="Meghívókód"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                      />
                      <button
                        className="primary"
                        disabled={busy || !joinCode}
                        onClick={() =>
                          act(
                            { action: "join", code: joinCode },
                            "Csatlakoztál a saját játékosodhoz.",
                          )
                        }
                      >
                        Csatlakozás
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={"notice " + (locked ? "warning" : "")}>
                      <span>
                        {locked ? <Lock size={16} /> : <Timer size={16} />}
                      </span>
                      {locked
                        ? "A tippadás lezárult. A mentett tippjeidet alább láthatod."
                        : "Tippzárás: " +
                          date(race.deadline, true) +
                          " · FP1 kezdés mínusz 1 óra."}
                    </div>
                    <div className="fp1-info">
                      <span>
                        Első szabadedzés: <b>{date(race.practice1, true)}</b>
                      </span>
                      <a
                        href={race.scheduleSource}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Hivatalos időrend ↗
                      </a>
                      {game.user.authType === "password" && (
                        <button
                          className="text-link"
                          onClick={() => setShowPassword(true)}
                        >
                          Jelszó módosítása
                        </button>
                      )}
                    </div>
                    <PicksForm
                      data={draft}
                      setData={changeDraft}
                      sprint={race.sprint}
                      disabled={locked}
                      evaluation={race.result}
                    />
                    <div className="editor-footer">
                      <span>
                        {dirty
                          ? "Nem mentett változtatások"
                          : "A próbatippedet ez a böngésző tárolja."}
                      </span>
                      <button
                        className="primary"
                        disabled={busy || locked || !dirty}
                        onClick={async () => {
                          const r = await act(
                            { action: "save-prediction", raceId, data: draft },
                            "A próbatipped elmentve ebben a böngészőben.",
                          );
                          if (r) setDirty(false);
                        }}
                      >
                        <Save size={17} />
                        {busy ? "Mentés…" : "Tipp mentése"}
                      </button>
                    </div>
                  </>
                )}
              </section>
              <aside>
                {leaderboard()}
                <div className="panel compact-note">
                  <h3>Minden ezred számít.</h3>
                  <p>
                    Pontos pole köridő: 10 pont. A dobogó helyes sorrendje: 5, 4
                    és 3 pont. Jó versenyző rossz helyen: 1 pont.
                  </p>
                  <button
                    className="text-link"
                    onClick={() => switchTab("rules")}
                  >
                    Részletes pontozás <ArrowRight size={14} />
                  </button>
                </div>
              </aside>
            </div>
          )}
          {tab === "community" && (
            <>
              <div className="section-toolbar">
                <p>
                  Mindenki tippje egymás mellett.{" "}
                  <span className="muted">
                    {hasResult
                      ? "Az eredmények alapján újraszámított pontokkal."
                      : "A pontok az eredmények beírása után jelennek meg."}
                  </span>
                </p>
                <button className="outline" onClick={csvDownload}>
                  <Download size={15} />
                  CSV export
                </button>
              </div>
              <div className="community-score-legend">
                <ScoreLegend />
              </div>
              {community()}
              <div className="panel result-summary">
                <div className="panel-title">
                  <div>
                    <span className="eyebrow">A VISZONYÍTÁSI ALAP</span>
                    <h2>Valós eredmények</h2>
                  </div>
                  <span className="pill">{race.resultSource}</span>
                </div>
                <div className="result-columns">
                  <div>
                    <span className="eyebrow">Pole köridő</span>
                    <b>{race.result.pole || "Eredményre várunk"}</b>
                  </div>
                  {groups
                    .filter((g) => race.sprint || !g.startsWith("sprint"))
                    .map((g) => (
                      <div key={g}>
                        <span className="eyebrow">{groupNames[g]}</span>
                        {[0, 1, 2].map((i) => (
                          <span key={i}>
                            {i + 1}.{" "}
                            <Driver
                              name={race.result[g]?.[i]}
                              emptyLabel="Eredményre vár"
                            />
                          </span>
                        ))}
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
          {tab === "players" && (
            <>
              <div className="player-switcher">
                {game.players.map((p: Data) => (
                  <button
                    className={
                      "profile-button " + (profileId === p.id ? "selected" : "")
                    }
                    key={p.id}
                    onClick={() => setProfileId(p.id)}
                  >
                    <Avatar p={p} />
                    <span>
                      <b>{p.name}</b>
                      <small>
                        {game.standings.find((v: Data) => v.id === p.id).total}{" "}
                        összpont
                      </small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
              <div className="profile-title">
                <Avatar
                  p={game.players.find((p: Data) => p.id === profileId)}
                />
                <div>
                  <span className="eyebrow">MINDEN TIPP EGY HELYEN</span>
                  <h2>
                    {game.players.find((p: Data) => p.id === profileId).name}{" "}
                    szezonja
                  </h2>
                </div>
              </div>
              <div className="profile-history">
                {game.races.map((r: Data) => (
                  <details key={r.id}>
                    <summary>
                      <span>
                        <b>
                          {String(r.round).padStart(2, "0")} · {r.name}
                        </b>
                        <small>
                          {date(r.date)} ·{" "}
                          {r.sprint ? "Sprint hétvége" : "Normál hétvége"}
                        </small>
                      </span>
                      <b>
                        {
                          r.predictions.find(
                            (p: Data) => p.playerId === profileId,
                          ).score.total
                        }{" "}
                        pont
                      </b>
                      <ChevronRight size={17} />
                    </summary>
                    {community(
                      r,
                      game.players.filter((p: Data) => p.id === profileId),
                    )}
                  </details>
                ))}
              </div>
            </>
          )}
          {tab === "calendar" && (
            <>
              <div className="section-toolbar">
                <p>
                  A játék az Excelben szereplő 16 hétvégét követi, Ausztriától
                  Abu Dhabiig.
                </p>
                <button className="outline" onClick={csvDownload}>
                  <Download size={16} />
                  Eredmények exportálása
                </button>
              </div>
              <div className="panel calendar-table">
                <div className="calendar-row table-header">
                  <span>FORDULÓ / HELYSZÍN</span>
                  <span>IDŐPONT</span>
                  <span>ÁLLAPOT</span>
                  {game.players.map((p: Data) => (
                    <span key={p.id}>{p.name}</span>
                  ))}
                  <span />
                </div>
                {game.races.map((r: Data) => (
                  <button
                    className={
                      "calendar-row " + (r.id === raceId ? "active" : "")
                    }
                    key={r.id}
                    onClick={() => {
                      chooseRace(r.id);
                      switchTab("community");
                    }}
                  >
                    <span className="calendar-venue">
                      <em>{String(r.round).padStart(2, "0")}</em>
                      <div>
                        <b>{r.name}</b>
                        <small>
                          {r.circuit}
                          {r.sprint ? " · Sprint" : ""}
                        </small>
                        <small className="calendar-deadline">
                          Tippzárás: {date(r.deadline, true)}
                        </small>
                      </div>
                    </span>
                    <span>{date(r.date)}</span>
                    <span
                      className={
                        "status-badge " + (r.result.race?.[0] ? "done" : "")
                      }
                    >
                      {r.result.race?.[0]
                        ? "Eredmény megvan"
                        : Date.parse(r.deadline) > now
                          ? "Tippelhető"
                          : "Eredményre vár"}
                    </span>
                    {game.players.map((p: Data) => (
                      <b className="calendar-points" key={p.id}>
                        {r.result.qualifying?.[0]
                          ? r.predictions.find((v: Data) => v.playerId === p.id)
                              .score.total
                          : "—"}
                      </b>
                    ))}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            </>
          )}
          {tab === "weekend" && (
            <WeekendSchedule race={race} now={now} selector={raceSelect()} />
          )}
          {tab === "paddock" && <Paddock />}
          {tab === "circuits" && (
            <CircuitExplorer key={race.id} initialRaceId={race.id} />
          )}
          {tab === "rules" && (
            <>
              <div className="rules-hero">
                <span className="eyebrow">A TÁBLÁZAT SZABÁLYAI, A WEBEN</span>
                <h2>
                  Találd el a sorrendet.
                  <br />
                  <span>Vagy az ezredet.</span>
                </h2>
                <p>
                  A pontozás az Excel Pontozás lapját követi. Minden eredmény
                  mentése után az összes játékos pontja automatikusan frissül.
                </p>
              </div>
              <div className="rules-grid">
                <section className="panel">
                  <div className="panel-title">
                    <h2>
                      <Timer size={22} />
                      Pole köridő
                    </h2>
                    <b className="max-points">
                      10 <small>MAX</small>
                    </b>
                  </div>
                  <div className="rules-table">
                    {[
                      ["Pontos találat", "10"],
                      ["0,001–0,100 mp", "9"],
                      ["0,101–0,200 mp", "8"],
                      ["0,201–0,300 mp", "7"],
                      ["0,301–0,400 mp", "6"],
                      ["0,401–0,500 mp", "5"],
                      ["0,501–0,600 mp", "4"],
                      ["0,601–0,700 mp", "3"],
                      ["0,701–0,800 mp", "2"],
                      ["0,801–1,000 mp", "1"],
                      ["1,000 mp fölött", "0"],
                    ].map(([label, points]) => (
                      <div key={label}>
                        <span>{label}</span>
                        <b>{points} pont</b>
                      </div>
                    ))}
                  </div>
                </section>
                <div>
                  <section className="panel podium-rules">
                    <div className="panel-title">
                      <h2>
                        <Trophy size={22} />
                        Dobogós tippek
                      </h2>
                    </div>
                    <div className="podium-visual">
                      {[1, 0, 2].map((i) => (
                        <div className={"podium-step p" + i} key={i}>
                          <b>
                            {[5, 4, 3][i]}
                            <small>pont</small>
                          </b>
                          <span>{i + 1}. hely</span>
                        </div>
                      ))}
                    </div>
                    <p>
                      Jó versenyző, másik helyen a TOP 3-ban: <b>1 pont</b>. A
                      TOP 3-on kívüli versenyző: <b>0 pont</b>.
                    </p>
                    <p>
                      Ugyanez érvényes az időmérőre, a futamra, a
                      sprintidőmérőre és a sprintre.
                    </p>
                  </section>
                  <section className="panel compact-note">
                    <h3>A hétvége maximuma</h3>
                    <div className="max-row">
                      <span>Normál hétvége</span>
                      <b>34 pont</b>
                    </div>
                    <div className="max-row">
                      <span>Sprint hétvége</span>
                      <b>58 pont</b>
                    </div>
                    <p>
                      Minden hétvége összes tippje az első szabadedzés (FP1)
                      kezdete előtt pontosan 1 órával zárul. A határidő után a
                      szerver sem fogad el módosítást.
                    </p>
                  </section>
                </div>
              </div>
              <section className="panel import-note">
                <h3>Az Excel átvétele</h3>
                {game.notes.map((s: string) => (
                  <p key={s}>{s}</p>
                ))}
                <p>
                  A neveknél a felesleges szóközöket, a „Russel” és „Vestappen”
                  elírást egységesítettük. Az alábbi eltérések a Pontozás lap
                  szabályai szerint újraszámított értékek és az eredeti
                  pontszámok között vannak.
                </p>
                <div className="audit-grid">
                  {game.standings.map((p: Data) => (
                    <div key={p.id}>
                      <Avatar p={p} />
                      <span>{p.name}</span>
                      <small>Excel: {p.excelTotal}</small>
                      <b>Újraszámítva: {p.total}</b>
                    </div>
                  ))}
                </div>
                <details>
                  <summary>Eltérő versenypontok megtekintése</summary>
                  {game.races.flatMap((r: Data) =>
                    r.predictions
                      .filter((p: Data) => p.score.total !== p.excelScore)
                      .map((p: Data) => (
                        <p key={r.id + p.playerId}>
                          {r.name} ·{" "}
                          {
                            game.players.find((v: Data) => v.id === p.playerId)
                              .name
                          }
                          : Excel {p.excelScore} → {p.score.total} pont
                        </p>
                      )),
                  )}
                </details>
              </section>
            </>
          )}
          {tab === "admin" && game.user?.admin && (
            <>
              <div className="form-layout">
                <section className="panel editor-panel">
                  <div className="panel-title">
                    <div>
                      <span className="eyebrow">{race.name.toUpperCase()}</span>
                      <h2>Valós eredmények</h2>
                    </div>
                    <button
                      className="outline"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          const r = await fetch(
                              "/api/game?online=" + encodeURIComponent(raceId),
                            ),
                            d: Data = await r.json();
                          if (!r.ok) throw new Error(d.error);
                          setResultDraft(d.data);
                          setResultSource(d.source);
                          setResultDirty(true);
                          setOnlineNote([d.note, ...d.warnings].join(" "));
                          setToast({
                            text: "Eredmények betöltve. Ellenőrizd őket, majd mentsd.",
                          });
                        } catch (e) {
                          setToast({
                            text:
                              e instanceof Error
                                ? e.message
                                : "A frissítés sikertelen.",
                            error: true,
                          });
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      <RefreshCw size={15} />
                      Eredményimport
                    </button>
                  </div>
                  <div className="notice">
                    <Info size={16} />
                    Az eredmény mentése minden játékos pontját frissíti. Az üres
                    dobogó még nincs pontozva.
                  </div>
                  {onlineNote && (
                    <div className="notice warning">{onlineNote}</div>
                  )}
                  <PicksForm
                    data={resultDraft}
                    setData={changeResult}
                    sprint={race.sprint}
                  />
                  <div className="editor-footer">
                    <span>
                      {resultDirty
                        ? "Mentésre váró eredmények"
                        : "Forrás: " + race.resultSource}
                    </span>
                    <button
                      className="primary"
                      disabled={busy || !resultDirty}
                      onClick={async () => {
                        const r = await act(
                          {
                            action: "save-result",
                            raceId,
                            data: resultDraft,
                            source: resultSource,
                          },
                          "Az eredmények és a pontok frissültek.",
                        );
                        if (r) setResultDirty(false);
                      }}
                    >
                      <Save size={17} />
                      Eredmény mentése
                    </button>
                  </div>
                </section>
                <aside>
                  <section className="panel compact-note">
                    <h3>Első szabadedzés (FP1)</h3>
                    <p>
                      A kezdés a készüléked helyi időzónájában. A tippzárás
                      automatikusan 1 órával korábban lesz.
                    </p>
                    <p>
                      <b>Tippzárás: {date(race.deadline, true)}</b>
                    </p>
                    <a
                      className="text-link"
                      href={race.scheduleSource}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Hivatalos menetrend ↗
                    </a>
                    <input
                      aria-label="FP1 kezdés időpontja"
                      type="datetime-local"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                    <button
                      className="outline wide"
                      disabled={busy || !deadline}
                      onClick={() =>
                        act(
                          {
                            action: "practice1",
                            raceId,
                            practice1: new Date(deadline).toISOString(),
                          },
                          "Az FP1 kezdés és a tippzárás frissült.",
                        )
                      }
                    >
                      FP1 kezdés mentése
                    </button>
                  </section>
                  <section className="panel compact-note">
                    <h3>Közös pontszámítás</h3>
                    <p>
                      A tabella az aktuális tippekből és eredményekből számol. A
                      frissítés mindenkinél látszik.
                    </p>
                    <button
                      className="primary wide"
                      disabled={busy}
                      onClick={() =>
                        act(
                          { action: "refresh" },
                          "A teljes pontszámítás frissült.",
                        )
                      }
                    >
                      <RefreshCw size={16} />
                      Pontok frissítése
                    </button>
                    <button className="outline wide" onClick={csvDownload}>
                      <Download size={16} />
                      CSV biztonsági mentés
                    </button>
                  </section>
                </aside>
              </div>
              <section className="panel members-panel">
                <div className="panel-title">
                  <div>
                    <span className="eyebrow">SAJÁT FIÓK, SAJÁT TIPPEK</span>
                    <h2>A négy játékos fiókja</h2>
                  </div>
                </div>
                <p>
                  Minden játékos felhasználóneve a saját neve. A jelszavas
                  belépés a meglévő Excel-tippekhez kapcsolódik. Új ideiglenes
                  jelszó létrehozása kijelentkezteti a korábbi munkameneteket.
                </p>
                <div className="members-grid">
                  {game.players.map((p: Data) => (
                    <div key={p.id}>
                      <Avatar p={p} />
                      <b>{p.name}</b>
                      <code>{p.username}</code>
                      <small>
                        {p.accountReady
                          ? "Fiók elkészült"
                          : "Jelszó beállításra vár"}
                      </small>
                      <button
                        className="outline"
                        disabled={busy}
                        onClick={async () => {
                          const r = await act(
                            { action: "reset-account", playerId: p.id },
                            "Új ideiglenes jelszó elkészült.",
                          );
                          if (r)
                            setInvite({ name: p.name, password: r.password });
                        }}
                      >
                        Új ideiglenes jelszó
                      </button>
                      {game.user.authType === "chatgpt" && (
                        <label className="role-toggle">
                          <input
                            type="checkbox"
                            checked={p.accountAdmin}
                            disabled={busy}
                            onChange={(e) =>
                              act(
                                {
                                  action: "account-role",
                                  playerId: p.id,
                                  admin: e.target.checked,
                                },
                                "Jogosultság frissítve.",
                              )
                            }
                          />
                          Szervező
                        </label>
                      )}
                      {p.claimed ? (
                        <span className="green">
                          <Check size={15} />
                          Csatlakozott
                        </span>
                      ) : (
                        <button
                          className="outline"
                          disabled={busy}
                          onClick={async () => {
                            const r = await act(
                              { action: "invite", playerId: p.id },
                              "A meghívókód elkészült.",
                            );
                            if (r) setInvite({ name: p.name, code: r.code });
                          }}
                        >
                          <Plus size={15} />
                          Meghívókód
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {!myPlayer && (
                  <button
                    className="text-link"
                    onClick={() => switchTab("picks")}
                  >
                    A saját játékosom összekapcsolása <ArrowRight size={15} />
                  </button>
                )}
              </section>
              <section className="panel activity-panel">
                <h3>Legutóbbi változások</h3>
                {game.audit.length ? (
                  game.audit.map((a: Data, i: number) => (
                    <div key={i}>
                      <span>{date(a.time, true)}</span>
                      <b>{a.action}</b>
                      <span>{a.detail}</span>
                    </div>
                  ))
                ) : (
                  <p className="muted">
                    A következő mentéstől itt látszanak a változások.
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </main>
      <footer className="site-footer">
        <span>
          <b>//</b> TIPP KLUB <small>2026</small>
        </span>
        <p>
          Baráti tippjáték. Pályarajzok és képek:{" "}
          <a
            target="_blank"
            rel="noreferrer"
            href="https://www.formula1.com/en/racing/2026"
          >
            Formula1.com
          </a>
          .
        </p>
        <button className="text-link" onClick={() => switchTab("rules")}>
          Szabályok
        </button>
      </footer>
      <nav className="mobile-nav">
        {tabs
          .filter((t) =>
            [
              "overview",
              "picks",
              "community",
              "weekend",
              "circuits",
              "paddock",
            ].includes(t[0]),
          )
          .map(([id, label, Icon]) => (
            <button
              key={id}
              className={tab === id ? "selected" : ""}
              onClick={() => switchTab(id)}
            >
              <Icon size={21} />
              <span>
                {label === "Versenynaptár"
                  ? "Naptár"
                  : label === "Közös tippek"
                    ? "Tippek"
                    : label === "F1 statisztika"
                      ? "F1 stat"
                      : label}
              </span>
            </button>
          ))}
      </nav>
      {showPassword && (
        <div className="modal-backdrop">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Jelszó módosítása"
            className="panel password-modal"
          >
            <button
              className="icon-button modal-close"
              aria-label="Bezárás"
              onClick={() => setShowPassword(false)}
            >
              <X size={22} />
            </button>
            <AccountPanel
              players={game.players}
              change
              onDone={async () => {
                await reload();
                setShowPassword(false);
              }}
            />
          </div>
        </div>
      )}
      {toast && (
        <div
          role={toast.error ? "alert" : "status"}
          className={"toast " + (toast.error ? "error" : "")}
        >
          <span>
            {toast.error ? <Info size={19} /> : <CheckCircle2 size={19} />}
          </span>
          {toast.text}
          <button
            className="icon-button"
            aria-label="Értesítés bezárása"
            onClick={() => setToast(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {invite && (
        <div className="modal-backdrop">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-title"
            className="panel invite-modal"
          >
            <button
              className="modal-close icon-button"
              aria-label="Bezárás"
              onClick={() => setInvite(null)}
            >
              <X size={22} />
            </button>
            <Users size={32} className="red" />
            <h2 id="invite-title">{invite.name} belépése</h2>
            <p>
              {invite.password
                ? "Küldd el ezt az ideiglenes jelszót a játékosnak. Az első belépéskor saját jelszót kell választania."
                : "A ChatGPT-fiók összekapcsolásához használd ezt a meghívókódot."}
            </p>
            <code>{invite.password ?? invite.code}</code>
            <button
              className="primary wide"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    location.origin +
                      "\n" +
                      (invite.password
                        ? "Ideiglenes jelszó: " + invite.password
                        : "Meghívókód: " + invite.code),
                  );
                  setToast({ text: "A meghívó a vágólapon." });
                } catch {
                  setToast({ text: "Jelöld ki és másold ki a kódot." });
                }
              }}
            >
              <Copy size={16} />
              Meghívó másolása
            </button>
            <small>
              A belépési adatot csak most mutatjuk. Csak az érintett játékosnak
              küldd el.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}
