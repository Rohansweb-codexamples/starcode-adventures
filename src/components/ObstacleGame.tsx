import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, LockKeyhole, Play, RotateCcw, Sparkles, Trash2, Trophy } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { GameStage } from "@/components/GameStage";
import {
  COMMANDS,
  LEVELS,
  applyCommand,
  createInitialStar,
  type Command,
  type StarState,
} from "@/lib/game-engine";
import { playSuccessTune, playTone } from "@/lib/sound";
import { cn } from "@/lib/utils";

const wait = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));
const STORAGE_KEY = "star-steps-completed-levels";

export function ObstacleGame({ soundOn }: { soundOn: boolean }) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [program, setProgram] = useState<Command[]>([]);
  const [star, setStar] = useState<StarState>(() => createInitialStar(LEVELS[0]));
  const [activeBlock, setActiveBlock] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("Build a path, then press Run!");
  const [status, setStatus] = useState<"idle" | "running" | "won" | "crashed">("idle");
  const [completed, setCompleted] = useState<number[]>([]);
  const runId = useRef(0);
  const level = LEVELS[levelIndex] ?? LEVELS[0];

  useEffect(() => () => {
    runId.current += 1;
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
      if (Array.isArray(saved)) setCompleted(saved.filter((item): item is number => typeof item === "number"));
    } catch {
      // A blocked storage API should never stop the game.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // Progress remains available for this session.
    }
  }, [completed]);

  const reset = (nextLevelIndex = levelIndex) => {
    runId.current += 1;
    const nextLevel = LEVELS[nextLevelIndex] ?? LEVELS[0];
    setRunning(false);
    setProgram([]);
    setStar(createInitialStar(nextLevel));
    setActiveBlock(null);
    setStatus("idle");
    setMessage("Build a path, then press Run!");
  };

  const chooseLevel = (index: number) => {
    if (running || index === levelIndex) return;
    setLevelIndex(index);
    reset(index);
  };

  const addCommand = (command: Command) => {
    if (running || program.length >= level.maxBlocks) return;
    setProgram((current) => [...current, command]);
    setStatus("idle");
    setMessage(`${COMMANDS[command].label} added to your code.`);
    if (soundOn) playTone(420 + program.length * 25, 0.06, "sine", 0.025);
  };

  const removeCommand = (index: number) => {
    if (running) return;
    setProgram((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setStatus("idle");
    setMessage("Block removed. Keep building!");
  };

  const runProgram = async () => {
    if (running || program.length === 0) return;
    const thisRun = runId.current + 1;
    runId.current = thisRun;
    let currentStar = createInitialStar(level);
    setStar(currentStar);
    setRunning(true);
    setStatus("running");
    setMessage("Nova is following your code…");

    for (let index = 0; index < program.length; index += 1) {
      if (runId.current !== thisRun) return;
      const command = program[index];
      if (!command) break;
      setActiveBlock(index);
      await wait(430);
      if (runId.current !== thisRun) return;
      const result = applyCommand(level, currentStar, command);
      currentStar = result.state;
      setStar(currentStar);
      setMessage(result.message);
      if (soundOn) playTone(command === "jump" ? 660 : 440, 0.12, "triangle");

      if (result.status === "crashed") {
        setStatus("crashed");
        setRunning(false);
        setActiveBlock(null);
        if (soundOn) playTone(180, 0.28, "sawtooth", 0.035);
        return;
      }

      if (result.status === "won") {
        setStatus("won");
        setRunning(false);
        setActiveBlock(null);
        setCompleted((current) => current.includes(level.id) ? current : [...current, level.id]);
        if (soundOn) playSuccessTune();
        return;
      }
      await wait(180);
    }

    if (runId.current !== thisRun) return;
    setRunning(false);
    setActiveBlock(null);
    if (currentStar.column !== level.goal) {
      setStatus("crashed");
      setMessage("Almost! Add more moves to reach the flag.");
    } else if (level.id === 3) {
      setStatus("crashed");
      setMessage("Great path! Finish with a spin at the flag.");
    }
  };

  const isLocked = (index: number) => index > 0 && !completed.includes(index);

  return (
    <section className="game-workspace" aria-label="Code and play">
      <div className="level-strip">
        <div className="level-strip__label">
          <span>YOUR ADVENTURE</span>
          <strong>{completed.length} of {LEVELS.length} levels complete</strong>
        </div>
        <div className="level-tabs">
          {LEVELS.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={cn("level-tab", index === levelIndex && "level-tab--active")}
              onClick={() => chooseLevel(index)}
              disabled={running || isLocked(index)}
              aria-current={index === levelIndex ? "step" : undefined}
            >
              <span className="level-tab__number">
                {isLocked(index) ? <LockKeyhole size={14} /> : completed.includes(item.id) ? <Check size={15} strokeWidth={3} /> : item.id}
              </span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="workspace-grid">
        <div className="mission-column">
          <div className="mission-heading">
            <div>
              <span className="eyebrow">LEVEL {level.id} · {level.kicker}</span>
              <h2>{level.name}</h2>
            </div>
            <div className="mission-goal"><FlagIcon /> Reach the flag</div>
          </div>

          <GameStage level={level} star={star} running={running} won={status === "won"} />

          <div className={cn("game-message", `game-message--${status}`)} role="status" aria-live="polite">
            <span className="game-message__icon">
              {status === "won" ? <Trophy size={20} /> : status === "crashed" ? <RotateCcw size={20} /> : <Lightbulb size={20} />}
            </span>
            <div>
              <strong>{status === "won" ? "Level complete!" : status === "crashed" ? "Let’s debug it" : "Nova says"}</strong>
              <p>{status === "idle" ? level.hint : message}</p>
            </div>
            {status === "won" && levelIndex < LEVELS.length - 1 && (
              <button type="button" className="button button--small button--success" onClick={() => chooseLevel(levelIndex + 1)}>
                Next level <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="coding-panel">
          <div className="coding-panel__header">
            <div>
              <span className="eyebrow">BLOCK TOOLBOX</span>
              <h3>Build your code</h3>
            </div>
            <span className="block-count">{program.length}/{level.maxBlocks}</span>
          </div>

          <div className="command-palette">
            {level.available.map((command) => (
              <CodeBlock
                key={command}
                command={command}
                onClick={() => addCommand(command)}
                disabled={running || program.length >= level.maxBlocks}
              />
            ))}
          </div>
          <p className="palette-tip">Tap a block to add it to your program.</p>

          <div className="program-heading">
            <span>WHEN <Play size={12} fill="currentColor" /> IS CLICKED</span>
            {program.length > 0 && (
              <button type="button" onClick={() => { setProgram([]); setStatus("idle"); setMessage("Fresh start! Add some blocks."); }} disabled={running}>
                <Trash2 size={14} /> Clear
              </button>
            )}
          </div>

          <div className={cn("program-stack", program.length === 0 && "program-stack--empty")}>
            {program.length === 0 ? (
              <div className="empty-program">
                <Sparkles size={26} />
                <strong>Your code starts here</strong>
                <span>Add blocks from the toolbox above</span>
              </div>
            ) : (
              program.map((command, index) => (
                <CodeBlock
                  key={`${index}-${command}`}
                  command={command}
                  index={index}
                  active={activeBlock === index}
                  onRemove={() => removeCommand(index)}
                  compact
                />
              ))
            )}
          </div>

          <div className="run-controls">
            <button type="button" className="button button--run" onClick={runProgram} disabled={running || program.length === 0}>
              <Play size={19} fill="currentColor" /> {running ? "Running…" : "Run code"}
            </button>
            <button type="button" className="button button--icon" onClick={() => reset()} aria-label="Reset level" title="Reset level">
              <RotateCcw size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function FlagIcon() {
  return <span aria-hidden="true">⚑</span>;
}
