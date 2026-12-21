import { demoFetch as fetch } from "../demo-api";
("use client");
import { useState } from "react";
import { LogIn, LockKeyhole } from "lucide-react";
export default function AccountPanel({
  players,
  change = false,
  onDone,
}: {
  players: any[];
  change?: boolean;
  onDone: () => Promise<any>;
}) {
  const [username, setUsername] = useState(players[0]?.username ?? ""),
    [password, setPassword] = useState(""),
    [next, setNext] = useState(""),
    [confirm, setConfirm] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (change && next !== confirm) {
      setError("A két új jelszó nem egyezik.");
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          change
            ? {
                action: "change-password",
                currentPassword: password,
                newPassword: next,
              }
            : { action: "login", username, password },
        ),
      });
      const d: any = await r.json();
      if (!r.ok) throw new Error(d.error);
      setPassword("");
      setNext("");
      setConfirm("");
      await onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "A belépés sikertelen.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="connect-panel account-panel">
      {change ? <LockKeyhole size={34} /> : <LogIn size={34} />}
      <h3>{change ? "Válassz saját jelszót." : "A saját rajtrácsod."}</h3>
      <p>
        {change
          ? "Az első belépéskor cseréld le a kapott ideiglenes jelszót. Legalább 10 karaktert használj."
          : "A négy játékos fiókja már elkészült. Belépés után a korábbi Excel-tippek folytathatók."}
      </p>
      <form onSubmit={submit}>
        {!change && (
          <label>
            Játékos
            <select
              aria-label="Belépési játékos"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            >
              {players.map((p) => (
                <option key={p.id} value={p.username}>
                  {p.name} · {p.username}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {change ? "Jelenlegi jelszó" : "Jelszó"}
          <input
            aria-label={change ? "Jelenlegi jelszó" : "Jelszó"}
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {change && (
          <>
            <label>
              Új jelszó
              <input
                aria-label="Új jelszó"
                type="password"
                autoComplete="new-password"
                required
                minLength={10}
                maxLength={128}
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
            </label>
            <label>
              Új jelszó még egyszer
              <input
                aria-label="Új jelszó megerősítése"
                type="password"
                autoComplete="new-password"
                required
                minLength={10}
                maxLength={128}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>
          </>
        )}
        {error && (
          <div role="alert" className="account-error">
            {error}
          </div>
        )}
        <button className="primary wide" disabled={busy} type="submit">
          {busy ? "Egy pillanat…" : change ? "Saját jelszó mentése" : "Belépés"}
        </button>
      </form>
      {!change && (
        <>
          <small>
            A jelszót a szervezőtől kapod. Elfelejtett jelszó esetén ő tud új
            ideigleneset adni.
          </small>
        </>
      )}
    </div>
  );
}
