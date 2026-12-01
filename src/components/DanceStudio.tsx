import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronsUp,
  Music2,
  Play,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { NovaStar } from "@/components/NovaStar";
import { playTone } from "@/lib/sound";
import { cn } from "@/lib/utils";

type DanceMove = "left" | "right" | "up" | "down" | "spin" | "jump";

const MOVES: { id: DanceMove; label: string; icon: typeof ArrowLeft; note: number }[] = [
  { id: "left", label: "Slide left", icon: ArrowLeft, note: 330 },
  { id: "right", label: "Slide right", icon: ArrowRight, note: 392 },
  { id: "up", label: "Step up", icon: ArrowUp, note: 440 },
  { id: "down", label: "Step down", icon: ArrowDown, note: 349 },
  { id: "spin", label: "Spin around", icon: RotateCw, note: 523 },
  { id: "jump", label: "Star jump", icon: ChevronsUp, note: 659 },
];

const PRESETS: { name: string; description: string; moves: DanceMove[] }[] = [
  { name: "Party starter", description: "Spins, slides & one big jump", moves: ["right", "right", "spin", "left", "left", "jump", "spin"] },
  { name: "Moon bouncer", description: "A bouncy little space groove", moves: ["jump", "left", "jump", "right", "up", "down", "spin"] },
];

const wait = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export function DanceStudio({ soundOn }: { soundOn: boolean }) {
  const [routine, setRoutine] = useState<DanceMove[]>(["right", "spin", "left", "jump"]);
  const [playing, setPlaying] = useState(false);
  const [activeMove, setActiveMove] = useState<number | null>(null);
  const [currentMove, setCurrentMove] = useState<DanceMove | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [tempo, setTempo] = useState(2);
  const runId = useRef(0);

  useEffect(() => () => {
    runId.current += 1;
  }, []);

  const addMove = (move: DanceMove) => {
    if (!playing && routine.length < 16) {
      setRoutine((current) => [...current, move]);
      if (soundOn) playTone(MOVES.find((item) => item.id === move)?.note ?? 440, 0.07, "sine", 0.025);
    }
  };

  const stop = () => {
    runId.current += 1;
    setPlaying(false);
    setActiveMove(null);
    setCurrentMove(null);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
  };

  const runRoutine = async () => {
    if (playing || routine.length === 0) return;
    const thisRun = runId.current + 1;
    runId.current = thisRun;
    let currentPosition = { x: 0, y: 0 };
    let currentRotation = 0;
    setPosition(currentPosition);
    setRotation(0);
    setPlaying(true);

    for (let index = 0; index < routine.length; index += 1) {
      if (runId.current !== thisRun) return;
      const move = routine[index];
      if (!move) continue;
      setActiveMove(index);
      setCurrentMove(move);
      if (move === "left") currentPosition = { ...currentPosition, x: Math.max(-120, currentPosition.x - 48) };
      if (move === "right") currentPosition = { ...currentPosition, x: Math.min(120, currentPosition.x + 48) };
      if (move === "up") currentPosition = { ...currentPosition, y: Math.max(-65, currentPosition.y - 38) };
      if (move === "down") currentPosition = { ...currentPosition, y: Math.min(65, currentPosition.y + 38) };
      if (move === "spin") {
        currentRotation += 360;
        setRotation(currentRotation);
      }
      setPosition({ ...currentPosition });
      if (soundOn) playTone(MOVES.find((item) => item.id === move)?.note ?? 440, 0.18, "triangle", 0.045);
      await wait(760 - tempo * 120);
    }

    if (runId.current !== thisRun) return;
    setPlaying(false);
    setActiveMove(null);
    setCurrentMove(null);
  };

  const surpriseMe = () => {
    if (playing) return;
    const routineMoves = Array.from({ length: 8 }, () => MOVES[Math.floor(Math.random() * MOVES.length)]?.id ?? "spin");
    stop();
    setRoutine(routineMoves);
  };

  return (
    <section className="dance-workspace" aria-label="Dance studio">
      <div className="dance-intro">
        <div>
          <span className="eyebrow">NOVA'S DANCE STUDIO</span>
          <h2>Make moves. Make music.</h2>
          <p>Build a dance routine and watch your star bring it to life.</p>
        </div>
        <button type="button" className="button button--surprise" onClick={surpriseMe} disabled={playing}>
          <Shuffle size={17} /> Surprise me
        </button>
      </div>

      <div className="workspace-grid dance-grid">
        <div className="dance-stage-column">
          <div className={cn("dance-stage", playing && "dance-stage--playing")}>
            <div className="disco-ball" aria-hidden="true"><span /></div>
            <div className="dance-light dance-light--one" />
            <div className="dance-light dance-light--two" />
            <div className="dance-music-note dance-music-note--one"><Music2 /></div>
            <div className="dance-music-note dance-music-note--two"><Music2 /></div>
            <div className="dance-floor" aria-hidden="true">
              {Array.from({ length: 15 }, (_, index) => <span key={index} />)}
            </div>
            <div
              className={cn("dance-nova", currentMove === "left" && "dance-nova--left", currentMove === "right" && "dance-nova--right")}
              style={{ transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))` }}
            >
              <NovaStar dancing={playing} jumping={currentMove === "jump"} rotation={rotation} />
            </div>
            <div className="now-playing">
              <span className={cn("equalizer", playing && "equalizer--playing")}><i /><i /><i /></span>
              {playing ? "Nova is grooving" : "Ready when you are"}
            </div>
          </div>
          <div className="tempo-control">
            <div><Music2 size={18} /><strong>Tempo</strong></div>
            <span>Chill</span>
            <input
              aria-label="Dance tempo"
              type="range"
              min="1"
              max="3"
              step="1"
              value={tempo}
              onChange={(event) => setTempo(Number(event.target.value))}
              disabled={playing}
            />
            <span>Party</span>
          </div>
        </div>

        <div className="coding-panel dance-code-panel">
          <div className="coding-panel__header">
            <div><span className="eyebrow">MOVE TOOLBOX</span><h3>Choreograph Nova</h3></div>
            <span className="block-count">{routine.length}/16</span>
          </div>
          <div className="dance-palette">
            {MOVES.map((move) => {
              const Icon = move.icon;
              return (
                <button type="button" key={move.id} className={`dance-move dance-move--${move.id}`} onClick={() => addMove(move.id)} disabled={playing || routine.length >= 16}>
                  <Icon size={18} strokeWidth={2.8} /><span>{move.label}</span>
                </button>
              );
            })}
          </div>

          <div className="program-heading">
            <span>MY DANCE ROUTINE</span>
            {routine.length > 0 && <button type="button" onClick={() => { stop(); setRoutine([]); }} disabled={playing}><Trash2 size={14} /> Clear</button>}
          </div>
          <div className={cn("routine-stack", routine.length === 0 && "routine-stack--empty")}>
            {routine.length === 0 ? (
              <div className="empty-program"><Sparkles size={25} /><strong>No moves yet</strong><span>Pick a move to start your routine</span></div>
            ) : routine.map((move, index) => {
              const details = MOVES.find((item) => item.id === move);
              if (!details) return null;
              const Icon = details.icon;
              return (
                <div key={`${index}-${move}`} className={cn("routine-chip", `routine-chip--${move}`, activeMove === index && "routine-chip--active")}>
                  <span>{index + 1}</span><Icon size={16} /><strong>{details.label}</strong>
                  <button type="button" onClick={() => !playing && setRoutine((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove dance move ${index + 1}`} disabled={playing}><X size={14} /></button>
                </div>
              );
            })}
          </div>
          <div className="run-controls">
            <button type="button" className="button button--dance" onClick={runRoutine} disabled={playing || routine.length === 0}>
              <Play size={18} fill="currentColor" /> {playing ? "Dancing…" : "Start dancing"}
            </button>
            <button type="button" className="button button--icon" onClick={stop} aria-label="Reset dance"><RotateCcw size={19} /></button>
          </div>
        </div>
      </div>

      <div className="preset-section">
        <span>OR TRY A READY-MADE ROUTINE</span>
        <div className="preset-list">
          {PRESETS.map((preset) => (
            <button type="button" key={preset.name} className="preset-card" disabled={playing} onClick={() => { stop(); setRoutine(preset.moves); }}>
              <span className="preset-card__icon"><Sparkles size={20} /></span>
              <span><strong>{preset.name}</strong><small>{preset.description}</small></span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
