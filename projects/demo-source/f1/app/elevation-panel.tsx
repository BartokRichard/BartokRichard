"use client";
import { useState } from "react";
import { Mountain, ArrowUpRight, Play, Square } from "lucide-react";
import models from "../lib/track-models.json";

type Point = [number, number, number, number, number];
export default function ElevationPanel({ circuit }: { circuit: any }) {
  const [tour, setTour] = useState(false);
  const model = (models as Record<string, any>)[circuit.slug];
  if (!model) return null;
  const pts = model.points as Point[],
    official = model.quality === "official-anchors",
    id = "ribbon-" + circuit.slug;
  // One closed stroke: separate rounded segment caps created visible beads.
  const road =
    pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ") + "Z";
  const walls = pts
    .slice(0, -1)
    .map((a, i) => ({ a, b: pts[i + 1] }))
    .sort((a, b) => a.a[2] + a.b[2] - b.a[2] - b.b[2]);
  const high = pts.reduce((a, b) => (a[3] > b[3] ? a : b)),
    low = pts.reduce((a, b) => (a[3] < b[3] ? a : b));
  const profile = pts
    .map(
      (p, i) =>
        `${i ? "L" : "M"}${60 + p[4] * 780},${130 - ((p[3] - model.min) / Math.max(1, model.max - model.min)) * 80}`,
    )
    .join(" ");
  const value = (n: number) => (official ? "" : "≈ ") + Math.round(n) + " m";
  return (
    <section className="panel track-elevation">
      <div className="panel-title">
        <div>
          <span className="eyebrow">TRACK ELEVATION</span>
          <h2>
            <Mountain size={21} />A pálya ritmusa, térben.
          </h2>
        </div>
        <span
          className={"pill " + (official ? "verified-data" : "estimated-data")}
        >
          {official ? "Hivatalos magasságpontok" : "Domborzati becslés"}
        </span>
      </div>
      <div className="ribbon-stage">
        <div className="ribbon-caption">
          <span className="eyebrow">{circuit.circuit_name}</span>
          <div>
            <b>{official ? "97 m" : value(model.max - model.min)}</b>
            <span>
              {official ? "szintkülönbség" : "a domborzati modell tartománya"}
            </span>
          </div>
        </div>
        <svg
          className="ribbon-art"
          viewBox="0 0 900 440"
          role="img"
          aria-label={
            circuit.circuit_name +
            " statikus térbeli pályarajza. " +
            (official
              ? "Hivatalos 2026-os magasságpontokból."
              : "Szűrt terepmodellből készült becslés, nem pályafelmérés.")
          }
        >
          <defs>
            <linearGradient id={id + "-wall"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#7794a6" />
              <stop offset=".28" stopColor="#b2c9d5" />
              <stop offset=".75" stopColor="#3a5366" />
              <stop offset="1" stopColor="#182b3c" />
            </linearGradient>
            <linearGradient id={id + "-road"} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#e1edf1" />
              <stop offset=".5" stopColor="#8ba7b8" />
              <stop offset="1" stopColor="#eaf3f6" />
            </linearGradient>
          </defs>
          <ellipse
            cx="450"
            cy="382"
            rx="310"
            ry="27"
            fill="#000"
            opacity=".23"
          />
          {walls.map(({ a, b }, i) => (
            <polygon
              key={i}
              points={`${a[0]},${a[1]} ${b[0]},${b[1]} ${b[0]},${b[2]} ${a[0]},${a[2]}`}
              fill={`url(#${id}-wall)`}
              stroke="none"
            />
          ))}
          <g fill="none" strokeLinejoin="round">
            <path
              className="ribbon-road"
              d={road}
              stroke="#0b1b2a"
              strokeWidth="13"
            />
            <path d={road} stroke={`url(#${id}-road)`} strokeWidth="8" />
            <path
              d={road}
              stroke="#e8f5fb"
              strokeOpacity=".5"
              strokeWidth="1.2"
            />
          </g>
          {tour && (
            <g className="lap-tracer">
              <circle r="10" fill="#ff6655" opacity=".25">
                <animateMotion path={road} dur="18s" repeatCount="indefinite" />
              </circle>
              <circle r="4" fill="#fff" stroke="#ff6655" strokeWidth="2">
                <animateMotion path={road} dur="18s" repeatCount="indefinite" />
              </circle>
            </g>
          )}
          {[
            { p: high, text: value(model.max), color: "#ffb76c" },
            { p: low, text: value(model.min), color: "#70d3d9" },
          ].map(({ p, text, color }, i) => (
            <g key={i}>
              <circle
                cx={p[0]}
                cy={p[1]}
                r="5"
                fill={color}
                stroke="#0f1c29"
                strokeWidth="2"
              />
              <path
                d={`M${p[0]},${p[1] - 8}v-18`}
                stroke={color}
                strokeOpacity=".7"
              />
              <text
                x={Math.min(830, Math.max(70, p[0]))}
                y={p[1] - 36}
                textAnchor="middle"
                fill={color}
                fontSize="15"
                fontWeight="700"
                stroke="#101d29"
                strokeWidth="5"
                paintOrder="stroke"
              >
                {text}
              </text>
            </g>
          ))}
          <circle
            cx={pts[0][0]}
            cy={pts[0][1]}
            r="6"
            fill="#ff5548"
            stroke="#fff"
            strokeWidth="2"
          />
          <text
            x={Math.min(820, Math.max(80, pts[0][0] + 15))}
            y={pts[0][1] + 23}
            fill="#f4f7fa"
            fontSize="13"
            fontWeight="700"
            stroke="#101d29"
            strokeWidth="4"
            paintOrder="stroke"
          >
            RAJT / CÉL{official ? "" : " · közelítő"}
          </text>
          <text
            x="450"
            y="428"
            textAnchor="middle"
            fill="#8ea6b8"
            fontSize="12"
          >
            Sematikus nyomvonal · függőlegesen nagyított magasság
          </text>
        </svg>
      </div>
      <div className="track-tour-controls">
        <button
          className="outline"
          aria-pressed={tour}
          onClick={() => setTour((v) => !v)}
        >
          {tour ? <Square size={14} /> : <Play size={14} />}{" "}
          {tour ? "Körbemutató leállítása" : "Járd be a pályát"}
        </button>
        <span>Nyomvonal-bemutató · szemléltető tempó</span>
      </div>
      <div className="static-profile">
        <div>
          <span className="eyebrow">EGY TELJES KÖR</span>
          <span>
            {official
              ? "373–470 m · 2026"
              : "Becsült terepmagasság · nem aszfaltfelmérés"}
          </span>
        </div>
        <svg
          viewBox="0 0 900 170"
          role="img"
          aria-label="Magasságmenet a kör mentén"
        >
          <defs>
            <linearGradient id={id + "-fill"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#ff6556" stopOpacity=".25" />
              <stop offset="1" stopColor="#ff6556" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={profile + " L840,146 L60,146Z"} fill={`url(#${id}-fill)`} />
          <path d={profile} fill="none" stroke="#ff6556" strokeWidth="2.5" />
          <line x1="60" x2="840" y1="146" y2="146" stroke="#2e4051" />
          <text x="60" y="166" fill="#8ea6b8" fontSize="12">
            Rajt
          </text>
          <text x="840" y="166" fill="#8ea6b8" fontSize="12" textAnchor="end">
            Cél · {circuit.circuit_length_km.toLocaleString("hu-HU")} km
          </text>
        </svg>
      </div>
      <p className="track-method">
        {official
          ? "A Spa 2026-os hivatalos térképének 19 magasságpontja alapján, a köztes szakaszokon interpolálva."
          : "Szűrt és interpolált Mapzen terepadatok alapján. A környezet domborzatát szemlélteti; hidak, döntött kanyarok és az aszfalt magassága eltérhet."}
        {circuit.slug === "spain" &&
          " Madrid: tervezett nyomvonal és építés előtti terep; a La Monumental döntését nem ábrázolja. A végleges pálya a lenti hivatalos térképen látható."}
      </p>
      <details className="track-sources">
        <summary>Adatforrások és pontosság</summary>
        <div>
          <p>
            {official
              ? "A magassági adatok hivatalosak; a térbeli megjelenítés szemléltető grafika."
              : "A terepadatok névleges felbontása kb. 30 m, helyenként ennél durvább. A forrás legfeljebb 64 mintát szűr és simít, majd a nyomvonalra interpolál. A kijelzett értékek nem hivatalos pályaszintkülönbségek."}
          </p>
          <a href={model.source} target="_blank" rel="noreferrer">
            {official
              ? "Circuit de Spa-Francorchamps · 2026 PDF"
              : "Magasságadatok · F1TrackViewer"}{" "}
            <ArrowUpRight size={13} />
          </a>
          {!official && (
            <>
              <a
                href="https://www.opentopodata.org/datasets/mapzen/"
                target="_blank"
                rel="noreferrer"
              >
                OpenTopoData / Mapzen · adatleírás ↗
              </a>
              <a
                href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md"
                target="_blank"
                rel="noreferrer"
              >
                Terepadatok eredete és licencei ↗
              </a>
              <a href={model.geometrySource} target="_blank" rel="noreferrer">
                Nyomvonal · Tomislav Bacinger ↗
              </a>
              <a href="/licenses/bacinger-LICENSE.md">Nyomvonal licence</a>
              <a href="/licenses/f1trackviewer-LICENSE">
                F1TrackViewer licence
              </a>
            </>
          )}
          {circuit.elevation_profile && (
            <p>
              A történeti F1 grafika{" "}
              {circuit.elevation_profile.elevation_range_metres} m
              szintkülönbséget közöl (2016). Ezt a becsléssel nem vonjuk össze.{" "}
              <a
                href={circuit.elevation_profile.url}
                target="_blank"
                rel="noreferrer"
              >
                Archív grafika ↗
              </a>
            </p>
          )}
        </div>
      </details>
    </section>
  );
}
