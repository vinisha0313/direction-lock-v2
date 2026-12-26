const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start-button");
const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const CELL_SIZE = 40;
const BORDER_WIDTH = 4;
const PLAYER_SIZE = 24;
const playerCell = { column: 9, row: 7 };
const movementKeys = {
  arrowup: { column: 0, row: -1 },
  arrowdown: { column: 0, row: 1 },
  arrowleft: { column: -1, row: 0 },
  arrowright: { column: 1, row: 0 },
  w: { column: 0, row: -1 },
  s: { column: 0, row: 1 },
  a: { column: -1, row: 0 },
  d: { column: 1, row: 0 }
};
let gameLoopStarted = false;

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

  const movement = movementKeys[event.key.toLowerCase()];
  if (!movement) {
    return;
  }

  if (event.key.startsWith("Arrow")) {
    event.preventDefault();
  }

  if (event.repeat) {
    return;
  }

  const nextColumn = playerCell.column + movement.column;
  const nextRow = playerCell.row + movement.row;
  const columnCount = canvas.width / CELL_SIZE;
  const rowCount = canvas.height / CELL_SIZE;

  if (nextColumn < 0 || nextColumn >= columnCount || nextRow < 0 || nextRow >= rowCount) {
    return;
  }

  playerCell.column = nextColumn;
  playerCell.row = nextRow;
});
