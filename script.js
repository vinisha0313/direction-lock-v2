const titleScreen = document.querySelector("#title-screen");
const levelIntroScreen = document.querySelector("#level-intro-screen");
const tutorialScreen = document.querySelector("#tutorial-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start-button");
const levelStartButton = document.querySelector("#level-start-button");
const tutorialStepCount = document.querySelector("#tutorial-step-count");
const tutorialMessage = document.querySelector("#tutorial-message");
const tutorialNextButton = document.querySelector("#tutorial-next-button");
const tutorialNextLabel = document.querySelector("#tutorial-next-label");
const restartButton = document.querySelector("#restart-button");
const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const directionHud = document.querySelector("#direction-hud");
const lockedDirectionArrow = document.querySelector("#locked-direction-arrow");
const lockedDirectionWord = document.querySelector("#locked-direction-word");
const completionOverlay = document.querySelector("#completion-overlay");
const CELL_SIZE = 40;
const BORDER_WIDTH = 4;
const PLAYER_SIZE = 24;
const WALL_INSET = 4;
const level = {
  start: { column: 2, row: 7 },
  goal: { column: 8, row: 7 },
  walls: [
    { column: 5, row: 7 },
    { column: 4, row: 5 },
    { column: 8, row: 9 },
    { column: 11, row: 4 },
    { column: 12, row: 4 }
  ]
};
const playerCell = { ...level.start };
const movementDirections = {
  up: { column: 0, row: -1, arrow: "↑", label: "Up" },
  down: { column: 0, row: 1, arrow: "↓", label: "Down" },
  left: { column: -1, row: 0, arrow: "←", label: "Left" },
  right: { column: 1, row: 0, arrow: "→", label: "Right" }
};
const movementKeys = {
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right"
};
const tutorialSteps = [
  "Move one cell with an arrow key or WASD.",
  "After a successful move, that direction locks for your next move.",
  "Choose a different direction to continue. Blocked moves don't change the lock."
];
let lockedDirection = null;
let gameStarted = false;
let gameLoopRunning = false;
let gameCompleted = false;
let currentTutorialStep = 0;

function updateDirectionHud(direction) {
  if (!direction) {
    lockedDirectionArrow.textContent = "—";
    lockedDirectionWord.textContent = "None";
    return;
  }

  lockedDirectionArrow.textContent = movementDirections[direction].arrow;
  lockedDirectionWord.textContent = movementDirections[direction].label;
}

function flashDirectionHud() {
  directionHud.classList.remove("is-flashing");
  void directionHud.offsetWidth;
  directionHud.classList.add("is-flashing");
}

function showTutorialStep() {
  tutorialStepCount.textContent = `Step ${currentTutorialStep + 1} of ${tutorialSteps.length}`;
  tutorialMessage.textContent = tutorialSteps[currentTutorialStep];
  tutorialNextLabel.textContent = currentTutorialStep === tutorialSteps.length - 1
    ? "Start Level"
    : "Next";
}

function drawArena() {
  context.fillStyle = "#0d1323";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.beginPath();
  context.strokeStyle = "rgb(119 146 190 / 16%)";
  context.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += CELL_SIZE) {
    context.moveTo(x + 0.5, 0);
    context.lineTo(x + 0.5, canvas.height);
  }

  for (let y = 0; y <= canvas.height; y += CELL_SIZE) {
    context.moveTo(0, y + 0.5);
    context.lineTo(canvas.width, y + 0.5);
  }

  context.stroke();

  for (const wall of level.walls) {
    const wallX = wall.column * CELL_SIZE;
    const wallY = wall.row * CELL_SIZE;
    context.fillStyle = "#273751";
    context.fillRect(
      wallX + WALL_INSET,
      wallY + WALL_INSET,
      CELL_SIZE - WALL_INSET * 2,
      CELL_SIZE - WALL_INSET * 2
    );
    context.strokeStyle = "#526581";
    context.lineWidth = 1;
    context.strokeRect(
      wallX + WALL_INSET + 0.5,
      wallY + WALL_INSET + 0.5,
      CELL_SIZE - WALL_INSET * 2 - 1,
      CELL_SIZE - WALL_INSET * 2 - 1
    );
  }

  const startX = level.start.column * CELL_SIZE;
  const startY = level.start.row * CELL_SIZE;
  context.fillStyle = "rgb(119 224 204 / 10%)";
  context.fillRect(startX + 2, startY + 2, CELL_SIZE - 4, CELL_SIZE - 4);

  const goalX = level.goal.column * CELL_SIZE;
  const goalY = level.goal.row * CELL_SIZE;
  context.save();
  context.shadowColor = "#ffc857";
  context.shadowBlur = 18;
  context.fillStyle = "rgb(255 200 87 / 12%)";
  context.fillRect(goalX + 2, goalY + 2, CELL_SIZE - 4, CELL_SIZE - 4);
  context.strokeStyle = "#ffc857";
  context.lineWidth = 2;
  context.strokeRect(goalX + 7, goalY + 7, CELL_SIZE - 14, CELL_SIZE - 14);
  context.beginPath();
  context.arc(goalX + CELL_SIZE / 2, goalY + CELL_SIZE / 2, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const borderOffset = BORDER_WIDTH / 2;
  context.strokeStyle = "#77e0cc";
  context.lineWidth = BORDER_WIDTH;
  context.strokeRect(
    borderOffset,
    borderOffset,
    canvas.width - BORDER_WIDTH,
    canvas.height - BORDER_WIDTH
  );

  const playerOffset = (CELL_SIZE - PLAYER_SIZE) / 2;
  context.fillStyle = "#77e0cc";
  context.fillRect(
    playerCell.column * CELL_SIZE + playerOffset,
    playerCell.row * CELL_SIZE + playerOffset,
    PLAYER_SIZE,
    PLAYER_SIZE
  );
}

function gameLoop() {
  drawArena();
  if (gameCompleted) {
    gameLoopRunning = false;
    return;
  }

  window.requestAnimationFrame(gameLoop);
}

function startGameLoop() {
  if (gameLoopRunning) {
    return;
  }

  gameLoopRunning = true;
  window.requestAnimationFrame(gameLoop);
}

function restartLevel() {
  playerCell.column = level.start.column;
  playerCell.row = level.start.row;
  lockedDirection = null;
  gameCompleted = false;
  completionOverlay.hidden = true;
  directionHud.classList.remove("is-flashing");
  updateDirectionHud(lockedDirection);
  startGameLoop();
}

startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  levelIntroScreen.hidden = false;
});

levelStartButton.addEventListener("click", () => {
  levelIntroScreen.hidden = true;
  tutorialScreen.hidden = false;
  currentTutorialStep = 0;
  showTutorialStep();
});

tutorialNextButton.addEventListener("click", () => {
  if (currentTutorialStep < tutorialSteps.length - 1) {
    currentTutorialStep += 1;
    showTutorialStep();
    return;
  }

  tutorialScreen.hidden = true;
  gameScreen.hidden = false;
  gameStarted = true;
  startGameLoop();
});

restartButton.addEventListener("click", restartLevel);

window.addEventListener("keydown", (event) => {
  if (!gameStarted) {
    return;
  }

  const direction = movementKeys[event.key.toLowerCase()];
  if (!direction) {
    return;
  }

  if (event.key.startsWith("Arrow")) {
    event.preventDefault();
  }

  if (event.repeat || gameCompleted) {
    return;
  }

  if (direction === lockedDirection) {
    flashDirectionHud();
    return;
  }

  const movement = movementDirections[direction];
  const nextColumn = playerCell.column + movement.column;
  const nextRow = playerCell.row + movement.row;
  const columnCount = canvas.width / CELL_SIZE;
  const rowCount = canvas.height / CELL_SIZE;

  if (nextColumn < 0 || nextColumn >= columnCount || nextRow < 0 || nextRow >= rowCount) {
    return;
  }

  if (level.walls.some((wall) => wall.column === nextColumn && wall.row === nextRow)) {
    return;
  }

  playerCell.column = nextColumn;
  playerCell.row = nextRow;
  lockedDirection = direction;
  updateDirectionHud(lockedDirection);

  if (nextColumn === level.goal.column && nextRow === level.goal.row) {
    gameCompleted = true;
    completionOverlay.hidden = false;
  }
});
