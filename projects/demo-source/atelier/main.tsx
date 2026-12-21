import React from "react";
import { createRoot } from "react-dom/client";
import SalonApp from "./SalonApp";
import { resetDemo } from "./demo-api";
import "./demo.css";
window.addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data?.type === "codenest-demo-reset")
    resetDemo();
});
createRoot(document.getElementById("root")!).render(
  <>
    <div className="demo-notice">
      CODNEST TECHNOLOGY / ATELIER DEMÓ{" "}
      <span>
        A foglalások csak a böngésződben tárolódnak. Használj kitalált adatokat.
      </span>
      <button
        onClick={() => {
          resetDemo();
          location.reload();
        }}
      >
        Alaphelyzet ↻
      </button>
    </div>
    <SalonApp />
  </>,
);
