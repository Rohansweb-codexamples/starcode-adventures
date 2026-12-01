import { Cloud, Flag, Sparkles } from "lucide-react";
import type { Level, StarState } from "@/lib/game-engine";
import { NovaStar } from "@/components/NovaStar";
import { cn } from "@/lib/utils";

type GameStageProps = {
  level: Level;
  star: StarState;
  running: boolean;
  won: boolean;
};

export function GameStage({ level, star, running, won }: GameStageProps) {
  const position = (column: number) => `${((column + 0.5) / level.columns) * 100}%`;

  return (
    <div className={cn("game-stage", won && "game-stage--won")} aria-label={`${level.name} obstacle course`}>
      <div className="stage-sky-speck stage-sky-speck--one" />
      <div className="stage-sky-speck stage-sky-speck--two" />
      <Cloud className="stage-cloud stage-cloud--one" strokeWidth={1.5} aria-hidden="true" />
      <Cloud className="stage-cloud stage-cloud--two" strokeWidth={1.5} aria-hidden="true" />
      <div className="stage-hill stage-hill--back" />
      <div className="stage-hill stage-hill--front" />

      {won && (
        <div className="stage-celebration" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((item) => <Sparkles key={item} className={`celebration-spark celebration-spark--${item + 1}`} />)}
        </div>
      )}

      <div className="stage-path" aria-hidden="true">
        {Array.from({ length: level.columns }, (_, index) => (
          <div className="stage-tile" key={index}>
            <span>{index + 1}</span>
          </div>
        ))}
      </div>

      {level.obstacles.map((obstacle) => (
        <div
          key={`${obstacle.column}-${obstacle.type}`}
          className={cn("stage-obstacle", `stage-obstacle--${obstacle.type}`)}
          style={{ left: position(obstacle.column) }}
          aria-label={obstacle.type}
          role="img"
        >
          {obstacle.type === "rock" ? (
            <svg viewBox="0 0 60 50" aria-hidden="true">
              <path d="M5 44 12 20 26 5l17 6 12 33Z" fill="currentColor" stroke="var(--ink)" strokeLinejoin="round" strokeWidth="3" />
              <path d="m13 21 16 5 14-15M29 26l4 18" fill="none" stroke="var(--rock-highlight)" strokeLinecap="round" strokeWidth="3" />
            </svg>
          ) : (
            <div className="puddle-shape"><span /><span /></div>
          )}
        </div>
      ))}

      <div className="stage-flag" style={{ left: position(level.goal) }} aria-label="Finish flag" role="img">
        <span className="stage-flag__burst"><Flag size={27} fill="currentColor" /></span>
      </div>

      <div
        className={cn("stage-nova", running && "stage-nova--running")}
        style={{ left: position(star.column) }}
      >
        <NovaStar jumping={star.jumping} rotation={star.rotation} dancing={won} />
      </div>
      <div className="stage-start-label" style={{ left: position(level.start) }}>START</div>
    </div>
  );
}
