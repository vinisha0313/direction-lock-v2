const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start-button");
const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const directionHud = document.querySelector("#direction-hud");
const lockedDirectionArrow = document.querySelector("#locked-direction-arrow");
const lockedDirectionWord = document.querySelector("#locked-direction-word");
const CELL_SIZE = 40;
const BORDER_WIDTH = 4;
const PLAYER_SIZE = 24;
const WALL_INSET = 4;
const playerCell = { column: 9, row: 7 };
const level = [
  { column: 10, row: 7 },
  { column: 5, row: 4 },
  { column: 6, row: 4 },
  { column: 7, row: 4 },
  { column: 13, row: 4 },
  { column: 14, row: 4 },
  { column: 15, row: 4 },
  { column: 5, row: 10 },
  { column: 6, row: 10 },
  { column: 7, row: 10 },
  { column: 13, row: 10 },
  { column: 14, row: 10 },
  { column: 15, row: 10 }
];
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
let lockedDirection = null;
let gameLoopStarted = false;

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

  for (const wall of level) {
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
  window.requestAnimationFrame(gameLoop);
}

startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  gameScreen.hidden = false;

  if (!gameLoopStarted) {
    gameLoopStarted = true;
    window.requestAnimationFrame(gameLoop);
  }
});

window.addEventListener("keydown", (event) => {
  if (!gameLoopStarted) {
    return;
  }

  const direction = movementKeys[event.key.toLowerCase()];
  if (!direction) {
    return;
  }

  if (event.key.startsWith("Arrow")) {
    event.preventDefault();
  }

  if (event.repeat) {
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

  if (level.some((wall) => wall.column === nextColumn && wall.row === nextRow)) {
    return;
  }

  playerCell.column = nextColumn;
  playerCell.row = nextRow;
  lockedDirection = direction;
  updateDirectionHud(lockedDirection);
});
