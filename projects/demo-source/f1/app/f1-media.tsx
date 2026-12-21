"use client";
import { useState } from "react";
import media from "../lib/f1-media.json";
export const teamColor = (id: string) =>
  (
    ({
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
    }) as Record<string, string>
  )[id] ?? "#adc5d9";
export const driverUrl = (id: string) => "#driver=" + encodeURIComponent(id);
export function DriverPortrait({
  id,
  name,
  className = "",
  priority = false,
}: {
  id: string;
  name: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false),
    asset = (media.drivers as Record<string, { image: string }>)[id];
  return asset && !failed ? (
    <img
      className={"driver-portrait " + className}
      src={asset.image}
      alt={name + " portréja"}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      width="440"
      height="440"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className={"portrait-unavailable " + className}>
      {name
        .split(" ")
        .map((s) => s[0])
        .join("")}
      <small>A kép nem tölthető be</small>
    </span>
  );
}
export function RacingCar({ team, name }: { team: string; name: string }) {
  const [failed, setFailed] = useState(false),
    asset = (media.teams as Record<string, { image: string }>)[team];
  return asset && !failed ? (
    <img
      className="paddock-car real-car"
      src={asset.image}
      alt={name + " hivatalos 2026-os Formula–1 autója"}
      width="900"
      height="224"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  ) : (
    <div className="car-unavailable">Az autó képe most nem érhető el.</div>
  );
}
