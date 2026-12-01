export type Command = "right" | "jump" | "spin" | "wait";
export type Direction = "up" | "right" | "down" | "left";

export type Obstacle = {
  column: number;
  type: "rock" | "puddle";
};

export type Level = {
  id: number;
  name: string;
  kicker: string;
  hint: string;
  columns: number;
  start: number;
  goal: number;
  obstacles: Obstacle[];
  maxBlocks: number;
  available: Command[];
  solution: Command[];
};

export type StarState = {
  column: number;
  jumping: boolean;
  rotation: number;
  direction: Direction;
};

export type StepResult = {
  state: StarState;
  status: "running" | "won" | "crashed";
  message: string;
};

export const COMMANDS: Record<
  Command,
  { label: string; shortLabel: string; description: string }
> = {
  right: {
    label: "Move right",
    shortLabel: "Move",
    description: "Hop forward one space",
  },
  jump: {
    label: "Jump forward",
    shortLabel: "Jump",
    description: "Leap over one obstacle",
  },
  spin: {
    label: "Spin",
    shortLabel: "Spin",
    description: "Do a happy twirl in place",
  },
  wait: {
    label: "Wait a beat",
    shortLabel: "Wait",
    description: "Pause for one musical beat",
  },
};

export const LEVELS: [Level, Level, Level] = [
  {
    id: 1,
    name: "Pebble Park",
    kicker: "First steps",
    hint: "A rock blocks the path. Jump to land safely on the other side!",
    columns: 6,
    start: 0,
    goal: 5,
    obstacles: [{ column: 2, type: "rock" }],
    maxBlocks: 5,
    available: ["right", "jump"],
    solution: ["right", "jump", "right", "right"],
  },
  {
    id: 2,
    name: "Puddle Crossing",
    kicker: "Mind the gap",
    hint: "Two obstacles need two jumps. Keep an eye on where Nova will land.",
    columns: 8,
    start: 0,
    goal: 7,
    obstacles: [
      { column: 1, type: "puddle" },
      { column: 4, type: "rock" },
    ],
    maxBlocks: 7,
    available: ["right", "jump", "wait"],
    solution: ["jump", "right", "jump", "right", "right"],
  },
  {
    id: 3,
    name: "Starlight Summit",
    kicker: "The big finale",
    hint: "Add a spin when you reach the flag to finish with star style!",
    columns: 9,
    start: 0,
    goal: 8,
    obstacles: [
      { column: 2, type: "rock" },
      { column: 5, type: "puddle" },
      { column: 7, type: "rock" },
    ],
    maxBlocks: 9,
    available: ["right", "jump", "spin"],
    solution: ["right", "jump", "right", "jump", "jump", "spin"],
  },
];

export const INITIAL_STAR: StarState = {
  column: 0,
  jumping: false,
  rotation: 0,
  direction: "right",
};

export function applyCommand(level: Level, state: StarState, command: Command): StepResult {
  if (command === "spin") {
    const nextState = { ...state, rotation: state.rotation + 360, jumping: false };
    const atGoal = state.column === level.goal;
    return {
      state: nextState,
      status: level.id === 3 && atGoal ? "won" : "running",
      message: atGoal ? "A perfect finishing twirl!" : "Nova spins with joy!",
    };
  }

  if (command === "wait") {
    return {
      state: { ...state, jumping: false },
      status: "running",
      message: "Taking a little breather…",
    };
  }

  const distance = command === "jump" ? 2 : 1;
  const nextColumn = state.column + distance;

  if (nextColumn > level.goal) {
    return {
      state,
      status: "crashed",
      message: "Too far! Nova needs to stop right on the flag.",
    };
  }

  if (command === "right") {
    const obstacle = level.obstacles.find((item) => item.column === nextColumn);
    if (obstacle) {
      return {
        state: { ...state, jumping: false },
        status: "crashed",
        message: obstacle.type === "rock" ? "Oof! Try jumping over the rock." : "Splash! Jump over the puddle.",
      };
    }
  }

  if (command === "jump") {
    const landingObstacle = level.obstacles.find((item) => item.column === nextColumn);
    if (landingObstacle) {
      return {
        state: { ...state, column: nextColumn, jumping: true },
        status: "crashed",
        message: "That landing spot is blocked. Try a different move!",
      };
    }
  }

  const nextState = {
    ...state,
    column: nextColumn,
    jumping: command === "jump",
    rotation: state.rotation,
  };

  if (nextColumn === level.goal) {
    if (level.id === 3) {
      return {
        state: nextState,
        status: "running",
        message: "You made it! Add one spin to celebrate.",
      };
    }
    return { state: nextState, status: "won", message: "You reached the flag!" };
  }

  return {
    state: nextState,
    status: "running",
    message: command === "jump" ? "What a leap!" : "One step closer!",
  };
}

export function createInitialStar(level: Level): StarState {
  return { ...INITIAL_STAR, column: level.start };
}

export function validateProgram(level: Level, program: Command[]): StepResult {
  let state = createInitialStar(level);
  let result: StepResult = { state, status: "running", message: "Ready to go!" };

  if (program.length > level.maxBlocks) {
    return { state, status: "crashed", message: `Use ${level.maxBlocks} blocks or fewer.` };
  }

  for (const command of program) {
    result = applyCommand(level, state, command);
    state = result.state;
    if (result.status !== "running") return result;
  }

  if (state.column !== level.goal) {
    return { state, status: "crashed", message: "Almost! Nova has not reached the flag yet." };
  }

  if (level.id === 3) {
    return { state, status: "crashed", message: "Great path! Finish with a spin at the flag." };
  }

  return { state, status: "won", message: "You reached the flag!" };
}
