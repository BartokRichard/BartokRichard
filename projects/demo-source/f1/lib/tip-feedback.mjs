export function tipFeedback(points, index, hasTip = true) {
  const max = [5, 4, 3][index];
  if (!hasTip)
    return { kind: "empty", label: "Még nincs tipp", points: null, max };
  if (points === null || points === undefined)
    return { kind: "pending", label: "Eredményre vár", points: null, max };
  if (points === max)
    return { kind: "perfect", label: "Tökéletes tipp", points, max };
  if (points === 1)
    return { kind: "partial", label: "Jó versenyző, másik hely", points, max };
  return { kind: "miss", label: "Nincs találat", points: 0, max };
}
export function poleFeedback(points, hasTip = true) {
  if (!hasTip)
    return {
      kind: "empty",
      label: "Még nincs köridőtipp",
      points: null,
      max: 10,
    };
  if (points === null || points === undefined)
    return {
      kind: "pending",
      label: "Pole eredményre vár",
      points: null,
      max: 10,
    };
  return {
    kind: points === 10 ? "perfect" : points > 0 ? "partial" : "miss",
    label:
      points === 10
        ? "Pontos köridő"
        : points > 0
          ? "Köridő közelsége alapján"
          : "Nincs találat",
    points,
    max: 10,
  };
}
