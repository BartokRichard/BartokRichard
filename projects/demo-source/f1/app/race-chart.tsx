"use client";
import { useState } from "react";
export default function RaceChart({ driver }: { driver: any }) {
  const [hover, setHover] = useState<number | null>(null),
    history = driver.history ?? [],
    max = Math.max(1, ...history.map((v: any) => v.round)),
    x = (r: number) => 35 + ((r - 1) / Math.max(1, max - 1)) * 630,
    y = (v: number) => 30 + ((Math.min(23, v) - 1) / 22) * 140;
  const path = history
      .map(
        (r: any, i: number) => `${i ? "L" : "M"}${x(r.round)},${y(r.position)}`,
      )
      .join(" "),
    selected = history.find((r: any) => r.round === hover);
  return (
    <div className="form-chart">
      <div className="chart-heading">
        <span className="eyebrow">FUTAMONKÉNTI HELYEZÉS · 2026</span>
        <span>
          {selected
            ? selected.name +
              " · " +
              selected.positionText +
              ". · " +
              selected.points +
              " pont"
            : "Érintsd meg a pontokat a részletekhez"}
        </span>
      </div>
      <svg
        viewBox="0 0 700 210"
        role="group"
        aria-label={driver.name + " 2026-os futameredményei"}
      >
        {[1, 5, 10, 15, 20].map((v) => (
          <g key={v}>
            <line
              x1="35"
              x2="665"
              y1={y(v)}
              y2={y(v)}
              stroke="#2b3a47"
              strokeDasharray="3 6"
            />
            <text x="7" y={y(v) + 4} fill="#8c9eaf" fontSize="11">
              {v}
            </text>
          </g>
        ))}
        <path
          className="form-chart-line"
          d={path}
          fill="none"
          stroke="var(--team)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {history.map((r: any) => (
          <g
            key={r.round}
            role="button"
            tabIndex={0}
            aria-label={
              r.name +
              ": " +
              r.positionText +
              ". hely, " +
              r.points +
              " pont, " +
              r.status
            }
            onFocus={() => setHover(r.round)}
            onPointerEnter={() => setHover(r.round)}
            onClick={() => setHover(r.round)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setHover(r.round);
              }
            }}
          >
            <title>
              {r.name + " · " + r.positionText + ". hely · " + r.status}
            </title>
            <circle
              cx={x(r.round)}
              cy={y(r.position)}
              r="12"
              fill="transparent"
            />
            <circle
              cx={x(r.round)}
              cy={y(r.position)}
              r={hover === r.round ? 6 : 4}
              fill="var(--team)"
              stroke="#14202b"
              strokeWidth="2"
            />
            <text
              x={x(r.round)}
              y="198"
              fill="#8c9eaf"
              textAnchor="middle"
              fontSize="10"
            >
              {r.round}
            </text>
          </g>
        ))}
      </svg>
      <p>
        Futam végi osztályozás; a kiesések is az eredménylista szerinti helyükön
        szerepelnek. A rajthelyek a futam rajtrácsát jelentik.
      </p>
    </div>
  );
}
