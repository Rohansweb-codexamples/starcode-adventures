import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Code2, Gamepad2, HelpCircle, Music2, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { DanceStudio } from "@/components/DanceStudio";
import { ObstacleGame } from "@/components/ObstacleGame";
import { NovaStar } from "@/components/NovaStar";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Star Steps — Code, Play & Dance" },
      { name: "description", content: "A playful coding game for kids. Build block programs, guide Nova past obstacles, and create your own star dance routines." },
      { property: "og:title", content: "Star Steps — Code, Play & Dance" },
      { property: "og:description", content: "Little blocks, big moves! Solve coding puzzles and choreograph a dancing star in your browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [mode, setMode] = useState<"game" | "dance">("game");
  const [soundOn, setSoundOn] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (!showHelp) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowHelp(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showHelp]);

  return (
    <div className="app-frame">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Star Steps home">
          <span className="brand__mark"><NovaStar small /></span>
          <span className="brand__name">Star<span>Steps</span></span>
        </a>

        <nav className="mode-switch" aria-label="Choose an activity">
          <button type="button" className={cn(mode === "game" && "active")} onClick={() => setMode("game")}>
            <Gamepad2 size={17} /> Code & play
          </button>
          <button type="button" className={cn(mode === "dance" && "active")} onClick={() => setMode("dance")}>
            <Music2 size={17} /> Dance studio
          </button>
        </nav>

        <div className="header-actions">
          <button type="button" className="header-icon-button" onClick={() => setSoundOn((current) => !current)} aria-label={soundOn ? "Turn sound off" : "Turn sound on"} title={soundOn ? "Sound on" : "Sound off"}>
            {soundOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button type="button" className="help-button" onClick={() => setShowHelp(true)} aria-label="How to play"><HelpCircle size={18} /><span>How to play</span></button>
        </div>
      </header>

      <main className="main-content">
        <div className="page-intro">
          <div>
            <div className="intro-kicker"><Sparkles size={15} /> LITTLE BLOCKS. BIG MOVES.</div>
            <h1>{mode === "game" ? <>Code it. Run it. <span>Shine!</span></> : <>Your code. <span>Your groove.</span></>}</h1>
            <p>{mode === "game" ? "Help Nova reach the flag, one brilliant block at a time." : "Stack dance moves and turn your code into a star performance."}</p>
          </div>
          <div className="device-note"><span className="device-note__dot" /> No sign-in. Saved on this device.</div>
        </div>

        {mode === "game" ? <ObstacleGame soundOn={soundOn} /> : <DanceStudio soundOn={soundOn} />}
      </main>

      <footer className="site-footer">
        <span><Code2 size={15} /> Made for curious coders</span>
        <span>Think it · Build it · Try it · Debug it</span>
      </footer>

      {showHelp && (
        <div className="help-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHelp(false); }}>
          <section className="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title">
            <button type="button" className="help-close" onClick={() => setShowHelp(false)} aria-label="Close instructions"><X size={20} /></button>
            <span className="help-dialog__icon"><NovaStar small /></span>
            <span className="eyebrow">A QUICK TOUR</span>
            <h2 id="help-title">You’re the programmer!</h2>
            <p>Tell Nova exactly what to do by putting code blocks in order.</p>
            <ol className="help-steps">
              <li><span>1</span><div><strong>Pick your blocks</strong><p>Tap Move, Jump, or Spin to add them to your program.</p></div></li>
              <li><span>2</span><div><strong>Run your code</strong><p>Press the green Run button and watch Nova follow each step.</p></div></li>
              <li><span>3</span><div><strong>Debug and retry</strong><p>Did something go wrong? Remove a block, change your plan, and try again!</p></div></li>
            </ol>
            <button type="button" className="button button--run help-got-it" onClick={() => setShowHelp(false)}>Let’s code! <Sparkles size={17} /></button>
          </section>
        </div>
      )}
    </div>
  );
}
