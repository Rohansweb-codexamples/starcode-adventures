import { describe, expect, it } from "vitest";
import { LEVELS, applyCommand, createInitialStar, validateProgram } from "./game-engine";

describe("Star Steps game rules", () => {
  it.each(LEVELS)("level $id can be completed with its intended solution", (level) => {
    expect(validateProgram(level, level.solution).status).toBe("won");
  });

  it("moving into the rock on level one crashes instead of passing through it", () => {
    const level = LEVELS[0];
    const firstMove = applyCommand(level, createInitialStar(level), "right");
    const result = applyCommand(level, firstMove.state, "right");

    expect(result.status).toBe("crashed");
    expect(result.state.column).toBe(1);
    expect(result.message).toBe("Oof! Try jumping over the rock.");
  });

  it("jumping moves two spaces and lands beyond the first rock", () => {
    const level = LEVELS[0];
    const firstMove = applyCommand(level, createInitialStar(level), "right");
    const result = applyCommand(level, firstMove.state, "jump");

    expect(result.state.column).toBe(3);
    expect(result.status).toBe("running");
  });

  it("level three requires a spin after reaching the flag", () => {
    const level = LEVELS[2];
    const withoutSpin = level.solution.slice(0, -1);

    expect(validateProgram(level, withoutSpin).message).toBe("Great path! Finish with a spin at the flag.");
    expect(validateProgram(level, [...withoutSpin, "spin"]).status).toBe("won");
  });
});
