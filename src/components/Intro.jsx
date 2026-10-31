import { useEffect, useState } from "react";
import { brandLogo } from "../data";

const INTRO_DURATION = 2450;

function markIntroSeen() {
  try {
    window.sessionStorage.setItem("techalfa-intro-seen", "true");
  } catch {
    // Session storage can be unavailable in private or restricted browsing modes.
  }
}

export default function Intro() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    try {
      return window.sessionStorage.getItem("techalfa-intro-seen") !== "true";
    } catch {
      return true;
    }
  });
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return undefined;
    const exitTimer = window.setTimeout(() => setLeaving(true), INTRO_DURATION - 450);
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      markIntroSeen();
    }, INTRO_DURATION);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  function skipIntro() {
    setLeaving(true);
    markIntroSeen();
    window.setTimeout(() => setVisible(false), 350);
  }

  if (!visible) return null;

  return (
    <div className={`intro-screen${leaving ? " is-leaving" : ""}`} aria-label="TechAlfa Community" role="status">
      <div className="intro-content">
        <span className="intro-logo-halo">
          <img className="intro-logo" src={brandLogo} alt="" width="1412" height="1114" />
        </span>
        <span className="intro-wordmark">TECHALFA <span>COMMUNITY</span></span>
        <span className="intro-rule" aria-hidden="true" />
      </div>
      {!leaving && <button className="intro-skip" type="button" onClick={skipIntro}>Skip intro <span aria-hidden="true">→</span></button>}
    </div>
  );
}
