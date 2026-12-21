import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import Dashboard from "./app/dashboard";
import DriverProfile from "./app/driver-profile";
import { getState, resetDemo } from "./demo-api";
import "./app/globals.css";
import "./app/experience.css";
import "./app/profiles.css";
import "./app/tip-feedback.css";
import "./demo.css";
function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return (
    <>
      <div className="portfolio-demo-note">
        <b>CODNEST TECHNOLOGY / F1 TIPP KLUB</b>
        <span>
          Minta játékosok és tippek · A mentés csak ebben a böngészőben
          történik.
        </span>
        <button
          onClick={() => {
            resetDemo();
            location.hash = "";
            location.reload();
          }}
        >
          Alaphelyzet ↻
        </button>
      </div>
      {hash.startsWith("#driver=") ? (
        <DriverProfile id={decodeURIComponent(hash.slice(8))} />
      ) : (
        <Dashboard key={hash} initial={getState()} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
