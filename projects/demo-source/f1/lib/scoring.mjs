export const drivers = [
  ["Russell", "George Russell", "Mercedes", "#6fe3c4"],
  ["Antonelli", "Kimi Antonelli", "Mercedes", "#6fe3c4"],
  ["Leclerc", "Charles Leclerc", "Ferrari", "#ff4545"],
  ["Hamilton", "Lewis Hamilton", "Ferrari", "#ff4545"],
  ["Norris", "Lando Norris", "McLaren", "#ff9d43"],
  ["Piastri", "Oscar Piastri", "McLaren", "#ff9d43"],
  ["Verstappen", "Max Verstappen", "Red Bull", "#669bff"],
  ["Hadjar", "Isack Hadjar", "Red Bull", "#669bff"],
  ["Lawson", "Liam Lawson", "Racing Bulls", "#8faaff"],
  ["Lindblad", "Arvid Lindblad", "Racing Bulls", "#8faaff"],
  ["Gasly", "Pierre Gasly", "Alpine", "#ef9dce"],
  ["Colapinto", "Franco Colapinto", "Alpine", "#ef9dce"],
  ["Ocon", "Esteban Ocon", "Haas", "#d9dddd"],
  ["Bearman", "Oliver Bearman", "Haas", "#d9dddd"],
  ["Hulkenberg", "Nico Hülkenberg", "Audi", "#f0716d"],
  ["Bortoleto", "Gabriel Bortoleto", "Audi", "#f0716d"],
  ["Sainz", "Carlos Sainz", "Williams", "#47bdff"],
  ["Albon", "Alexander Albon", "Williams", "#47bdff"],
  ["Alonso", "Fernando Alonso", "Aston Martin", "#57b599"],
  ["Stroll", "Lance Stroll", "Aston Martin", "#57b599"],
  ["Perez", "Sergio Pérez", "Cadillac", "#b8b6ae"],
  ["Bottas", "Valtteri Bottas", "Cadillac", "#b8b6ae"],
];
export const groups = ["qualifying", "race", "sprintQualifying", "sprint"];
export function emptyPrediction(sprint = false) {
  return {
    pole: "",
    qualifying: ["", "", ""],
    race: ["", "", ""],
    sprintQualifying: sprint ? ["", "", ""] : [],
    sprint: sprint ? ["", "", ""] : [],
  };
}
export function timeMs(value) {
  if (typeof value !== "string") return null;
  const m = /^(\d{1,2})[:.](\d{2})[.,](\d{3})$/.exec(value.trim());
  if (!m || Number(m[2]) > 59) return null;
  const ms = Number(m[1]) * 60000 + Number(m[2]) * 1000 + Number(m[3]);
  return ms > 0 ? ms : null;
}
export function polePoints(prediction, result) {
  const p = timeMs(prediction),
    r = timeMs(result);
  if (p === null || r === null) return null;
  const diff = Math.abs(p - r);
  if (diff === 0) return 10;
  if (diff <= 800) return 10 - Math.ceil(diff / 100);
  if (diff <= 1000) return 1;
  return 0;
}
export function podiumPoints(prediction, result) {
  if (!Array.isArray(result) || result.length !== 3 || result.some((v) => !v))
    return [null, null, null];
  return [0, 1, 2].map((i) =>
    !prediction?.[i]
      ? null
      : prediction[i] === result[i]
        ? [5, 4, 3][i]
        : result.includes(prediction[i])
          ? 1
          : 0,
  );
}
export function scorePrediction(prediction, result, sprint = false) {
  const parts = { pole: polePoints(prediction?.pole, result?.pole) };
  for (const g of groups)
    parts[g] =
      sprint || !g.startsWith("sprint")
        ? podiumPoints(prediction?.[g], result?.[g])
        : [];
  const values = [parts.pole, ...groups.flatMap((g) => parts[g])];
  return {
    total: values.reduce((a, v) => a + (v ?? 0), 0),
    parts,
    scored: values.filter((v) => v !== null).length,
    max: sprint ? 58 : 34,
  };
}
export function validatePrediction(input, sprint) {
  if (!input || typeof input !== "object") throw new Error("Hiányzó tippek.");
  const data = emptyPrediction(sprint);
  data.pole = String(input.pole ?? "").trim();
  if (data.pole && timeMs(data.pole) === null)
    throw new Error(
      "A köridőt 1:31.374 vagy 1.31.374 formátumban add meg (perc, másodperc, ezredmásodperc).",
    );
  for (const g of groups) {
    if (!sprint && g.startsWith("sprint")) continue;
    if (!Array.isArray(input[g]) || input[g].length !== 3)
      throw new Error("Minden dobogóhoz három helyezés szükséges.");
    data[g] = input[g].map((v) => String(v ?? "").trim());
    if (data[g].some((v) => v && !drivers.some((d) => d[0] === v)))
      throw new Error("Ismeretlen versenyző.");
    const chosen = data[g].filter(Boolean);
    if (new Set(chosen).size !== chosen.length)
      throw new Error("Egy versenyző egy dobogón csak egyszer szerepelhet.");
  }
  return data;
}
