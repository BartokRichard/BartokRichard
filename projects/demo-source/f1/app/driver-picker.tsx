"use client";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { drivers } from "../lib/scoring.mjs";

export const numbers: Record<string, string> = {
  Russell: "63",
  Antonelli: "12",
  Leclerc: "16",
  Hamilton: "44",
  Norris: "1",
  Piastri: "81",
  Verstappen: "3",
  Hadjar: "6",
  Lawson: "30",
  Lindblad: "41",
  Gasly: "10",
  Colapinto: "43",
  Ocon: "31",
  Bearman: "87",
  Hulkenberg: "27",
  Bortoleto: "5",
  Sainz: "55",
  Albon: "23",
  Alonso: "14",
  Stroll: "18",
  Perez: "11",
  Bottas: "77",
};
export const teamStyle = (color: string) =>
  ({ "--team": color }) as CSSProperties;
export default function DriverPicker({
  value,
  onChange,
  unavailable = [],
  disabled = false,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  unavailable?: string[];
  disabled?: boolean;
  label: string;
}) {
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState(""),
    [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    id = useId();
  const selected = drivers.find((d) => d[0] === value),
    normalize = (v: string) =>
      v
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
  const filtered = drivers.filter((d) =>
      normalize(d[1] + " " + d[2] + " " + numbers[d[0]]).includes(
        normalize(query),
      ),
    ),
    available = filtered.filter(
      (d) => !unavailable.includes(d[0]) || d[0] === value,
    );
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .getElementById(id + "-option-" + available[active]?.[0])
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open, query]);
  function choose(v: string) {
    onChange(v);
    setOpen(false);
    setQuery("");
    trigger.current?.focus();
  }
  return (
    <div
      className={"driver-picker " + (open ? "is-open" : "")}
      ref={root}
      onBlurCapture={(e) => {
        if (
          e.relatedTarget &&
          !e.currentTarget.contains(e.relatedTarget as Node)
        )
          setOpen(false);
      }}
      style={teamStyle(selected?.[3] ?? "#56687d")}
    >
      <button
        type="button"
        className="driver-trigger"
        ref={trigger}
        disabled={disabled}
        aria-label={
          label +
          (selected
            ? " · " + selected[1] + " · " + selected[2]
            : " · Válassz versenyzőt")
        }
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
          setQuery("");
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            setActive(0);
          }
        }}
      >
        {selected ? (
          <>
            <span className="driver-number">{numbers[selected[0]]}</span>
            <span className="driver-identity">
              <strong>{selected[1]}</strong>
              <small>{selected[2]}</small>
            </span>
          </>
        ) : (
          <span className="driver-placeholder">Válassz versenyzőt</span>
        )}
        <ChevronDown size={17} />
      </button>
      {open && (
        <div className="driver-dropdown">
          <div className="driver-search">
            <Search size={16} />
            <input
              ref={input}
              role="combobox"
              aria-label={
                label + " · Keresés név, csapat vagy rajtszám szerint"
              }
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={id}
              aria-activedescendant={
                available[active]
                  ? id + "-option-" + available[active][0]
                  : undefined
              }
              value={query}
              placeholder="Név, csapat vagy rajtszám…"
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  setOpen(false);
                  trigger.current?.focus();
                }
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((i) => Math.min(i + 1, available.length - 1));
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((i) => Math.max(0, i - 1));
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (available[active]) choose(available[active][0]);
                }
              }}
            />
            <button
              type="button"
              className="icon-button"
              aria-label="Választó bezárása"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <X size={15} />
            </button>
          </div>
          <div
            className="driver-options"
            role="listbox"
            id={id}
            aria-label={label}
          >
            {filtered.map((d, i) => {
              const blocked = unavailable.includes(d[0]) && d[0] !== value;
              return (
                <div
                  role="option"
                  aria-selected={d[0] === value}
                  aria-disabled={blocked}
                  id={id + "-option-" + d[0]}
                  key={d[0]}
                  className={
                    "driver-option " +
                    (available[active]?.[0] === d[0] ? "highlighted" : "") +
                    (blocked ? " unavailable" : "")
                  }
                  style={teamStyle(d[3])}
                  onPointerMove={() => {
                    const a = available.findIndex((v) => v[0] === d[0]);
                    if (a >= 0) setActive(a);
                  }}
                  onClick={() => !blocked && choose(d[0])}
                >
                  <span className="driver-number">{numbers[d[0]]}</span>
                  <span className="driver-identity">
                    <strong>{d[1]}</strong>
                    <small>
                      {d[2]}
                      {blocked ? " · már a dobogón" : ""}
                    </small>
                  </span>
                  {d[0] === value && <Check size={16} />}
                </div>
              );
            })}
            {!filtered.length && (
              <p className="picker-empty">Nincs ilyen versenyző.</p>
            )}
          </div>
          {value && (
            <button
              type="button"
              className="picker-clear"
              onClick={() => choose("")}
            >
              Választás törlése
            </button>
          )}
          <div className="picker-help">22 versenyző · 11 csapat · 2026</div>
        </div>
      )}
    </div>
  );
}
