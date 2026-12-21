import races from "./lib/demo-races.json";
import snapshot from "./lib/championship-snapshot.json";
import {
  emptyPrediction,
  scorePrediction,
  validatePrediction,
} from "./lib/scoring.mjs";
const KEY = "codenest-demo-f1-v1";
const players = [
  { id: "you", name: "Te", color: "#b9ee72" },
  { id: "apex", name: "Apex", color: "#66b4ff" },
  { id: "box", name: "Boxutca", color: "#ffa657" },
  { id: "kerb", name: "Kerékvetők", color: "#e595ba" },
].map((p) => ({ ...p, claimed: true, accountReady: true }));
function prediction(i: number, sprint: boolean) {
  const names = [
    "Norris",
    "Verstappen",
    "Leclerc",
    "Russell",
    "Hamilton",
    "Piastri",
  ];
  const pick = (n: number) => [
    names[(n + i) % 6],
    names[(n + i + 1) % 6],
    names[(n + i + 3) % 6],
  ];
  return {
    pole: "1:31." + String(274 + i * 90).padStart(3, "0"),
    qualifying: pick(1),
    race: pick(0),
    sprintQualifying: sprint ? pick(2) : [],
    sprint: sprint ? pick(3) : [],
  };
}
function fresh() {
  return {
    races: races.map((r, i) => ({
      ...r,
      result: i < 7 ? prediction(i, r.sprint) : emptyPrediction(r.sprint),
      resultSource: "Demóeredmény",
      resultUpdated: null,
      predictions: players.map((p, j) => ({
        playerId: p.id,
        data: i < 7 ? prediction(i + j, r.sprint) : emptyPrediction(r.sprint),
        excelScore: 0,
        updatedAt: null,
      })),
    })),
    audit: [],
  };
}
let state: any;
try {
  state = JSON.parse(localStorage.getItem(KEY) || "null") || fresh();
} catch {
  state = fresh();
}
const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
};
export function resetDemo() {
  state = fresh();
  persist();
}
export function getState() {
  const scored = state.races.map((r: any) => ({
    ...r,
    predictions: r.predictions.map((p: any) => ({
      ...p,
      score: scorePrediction(p.data, r.result, r.sprint),
    })),
  }));
  if (scored.every((r: any) => Date.parse(r.deadline) < Date.now()))
    scored.at(-1).deadline = new Date(Date.now() + 86400000 * 3).toISOString();
  const standings = players
    .map((p) => ({
      ...p,
      total: scored.reduce(
        (n: number, r: any) =>
          n + r.predictions.find((v: any) => v.playerId === p.id).score.total,
        0,
      ),
      excelTotal: 0,
    }))
    .sort((a, b) => b.total - a.total);
  return structuredClone({
    races: scored,
    players,
    standings,
    user: {
      displayName: "Próba játékos",
      admin: false,
      authType: "demo",
      mustChangePassword: false,
    },
    myPlayer: "you",
    audit: state.audit,
    notes: [
      "CodNest Technology demó: a játékosok, tippek és pontok illusztratív mintaadatok.",
    ],
    serverTime: new Date().toISOString(),
  });
}
const reply = (data: any, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
export async function demoFetch(input: string, options: any = {}) {
  if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const url = new URL(input, location.origin);
  if (url.pathname === "/api/championship") return reply(snapshot);
  if (url.pathname === "/api/account")
    return reply(
      { error: "A portfóliódemóhoz nincs szükség valódi fiókra." },
      400,
    );
  if (url.pathname !== "/api/game")
    return reply({ error: "Ez a végpont a demóban nem elérhető." }, 404);
  if (options.method !== "POST") return reply(getState());
  try {
    const b = JSON.parse(options.body || "{}");
    if (b.action !== "save-prediction" && b.action !== "refresh")
      return reply(
        { error: "A demóban a saját tippedet tudod szerkeszteni." },
        400,
      );
    if (b.action === "save-prediction") {
      const r = state.races.find((r: any) => r.id === b.raceId);
      if (!r) throw Error("Nincs ilyen verseny.");
      const actual = getState().races.find(
        (candidate: any) => candidate.id === b.raceId,
      );
      if (Date.parse(actual.deadline) < Date.now())
        return reply(
          { error: "Erre a hétvégére már lezárult a tippadás." },
          400,
        );
      const data = validatePrediction(b.data, r.sprint),
        p = r.predictions.find((p: any) => p.playerId === "you");
      p.data = data;
      p.updatedAt = new Date().toISOString();
      state.audit.unshift({
        time: p.updatedAt,
        action: "Próbatipp mentése",
        detail: r.name,
      });
      persist();
    }
    return reply({ ok: true });
  } catch (e) {
    return reply({ error: (e as Error).message }, 400);
  }
}
