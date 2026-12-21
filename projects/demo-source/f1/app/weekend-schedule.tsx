"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Flag,
  Lock,
  Timer,
  Zap,
} from "lucide-react";
import schedules from "../lib/schedules.json";
import { weekendSessions, sessionState, dayKey } from "../lib/weekend.mjs";
export default function WeekendSchedule({
  race,
  now,
  selector,
}: {
  race: any;
  now: number;
  selector?: React.ReactNode;
}) {
  const [zone, setZone] = useState("Europe/Bucharest");
  const schedule = { ...(schedules as any)[race.id], ...race.sessions },
    sessions = weekendSessions(schedule, race.practice1),
    days = [...new Set(sessions.map((s: any) => dayKey(s.start, zone)))];
  const next = sessions.find((s: any) => Date.parse(s.start) > now),
    active = sessions.find((s: any) => sessionState(s, now) === "scheduled");
  const time = (v: string) =>
    new Intl.DateTimeFormat("hu-HU", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(v));
  const fullDate = (v: string) =>
    new Intl.DateTimeFormat("hu-HU", {
      timeZone: zone,
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(new Date(v));
  const remaining = next ? Math.max(0, Date.parse(next.start) - now) : 0;
  return (
    <section
      className="panel weekend-schedule"
      aria-label={race.name + " versenyhétvége programja"}
    >
      <div className="schedule-header">
        <div>
          <span className="eyebrow">
            <CalendarDays size={14} /> A HÉTVÉGE MENETE · 2026
          </span>
          <h2>
            {race.name}
            <span>
              {sessions.some((s: any) => s.key === "sprint") ? (
                <>
                  <Zap size={13} /> Sprintes hétvége
                </>
              ) : (
                <>
                  <Flag size={13} /> Nagydíjhétvége
                </>
              )}
            </span>
          </h2>
          <p>{race.circuit} · Minden F1-es esemény egy helyen.</p>
        </div>
        <div className="schedule-settings">
          {selector}
          <label>
            <span>Az időpontok időzónája</span>
            <select
              aria-label="Menetrend időzónája"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            >
              <option value="Europe/Bucharest">Romániai idő · Bukarest</option>
              <option value="Europe/Budapest">
                Magyarországi idő · Budapest
              </option>
              <option value="UTC">UTC</option>
            </select>
          </label>
        </div>
      </div>
      <div className="schedule-pulse">
        <span className="live-dot" />
        <div>
          <small>
            {active
              ? "A HIVATALOS PROGRAM SZERINT MOST"
              : next
                ? "A KÖVETKEZŐ ESEMÉNY"
                : "A HÉTVÉGE PROGRAMJA LEZAJLOTT"}
          </small>
          <strong>
            {active
              ? active.name
              : next
                ? next.name
                : "Találkozunk a következő rajtnál."}
          </strong>
        </div>
        {next && !active && (
          <div className="session-countdown">
            <Timer size={16} />
            {Math.floor(remaining / 86400000) > 0
              ? Math.floor(remaining / 86400000) + "n "
              : ""}
            {String(Math.floor(remaining / 3600000) % 24).padStart(2, "0")}ó{" "}
            {String(Math.floor(remaining / 60000) % 60).padStart(2, "0")}p
          </div>
        )}
        {active && <span className="schedule-running">Tervezett idősáv</span>}
      </div>
      <div className="schedule-days">
        {days.map((day) => (
          <div className="schedule-day" key={day}>
            <h3>
              <CalendarDays size={15} />
              {fullDate(
                sessions.find((s: any) => dayKey(s.start, zone) === day)!.start,
              )}
            </h3>
            {sessions
              .filter((s: any) => dayKey(s.start, zone) === day)
              .map((s: any) => {
                const state = sessionState(s, now);
                return (
                  <article
                    className={
                      "session-row session-" +
                      s.kind +
                      " " +
                      (next?.key === s.key ? "next-session" : "") +
                      " " +
                      state
                    }
                    key={s.key}
                  >
                    <span className="session-code">{s.code}</span>
                    <div>
                      <h4>{s.name}</h4>
                      <small>
                        {state === "past"
                          ? "Tervezett időpont elmúlt"
                          : state === "scheduled"
                            ? "A program szerinti idősáv"
                            : state === "started"
                              ? "Kezdési időpont elmúlt"
                              : next?.key === s.key
                                ? "Következik"
                                : "A hétvége programjában"}
                      </small>
                    </div>
                    <time dateTime={s.start}>
                      {time(s.start)}
                      <small>{s.end ? "– " + time(s.end) : "rajt"}</small>
                    </time>
                  </article>
                );
              })}
          </div>
        ))}
      </div>
      {!sessions.length && (
        <p className="notice">
          A hétvége részletes programja még nem érhető el.
        </p>
      )}
      <div className="schedule-deadline">
        <Lock size={17} />
        <div>
          <strong>
            Tippzárás ·{" "}
            {race.deadline
              ? fullDate(race.deadline) + " · " + time(race.deadline)
              : "Még nincs időpont"}
          </strong>
          <span>
            Az első szabadedzés kezdete előtt 1 órával. A hétvége összes
            tippjére ez a határidő vonatkozik.
          </span>
        </div>
      </div>
      <div className="schedule-source">
        <span>
          <Clock3 size={12} /> {zone} · Tervezett program, változhat. Nem élő
          közvetítés.
        </span>
        <a href={schedule.source} target="_blank" rel="noreferrer">
          Hivatalos F1-menetrend <ArrowUpRight size={13} />
        </a>
      </div>
    </section>
  );
}
