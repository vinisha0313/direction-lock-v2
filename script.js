const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start-button");
const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
let gameLoopStarted = false;

function drawArena() {
  context.fillStyle = "#0d1323";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.beginPath();
  context.strokeStyle = "rgb(119 146 190 / 16%)";
  context.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += 40) {
    context.moveTo(x + 0.5, 0);
    context.lineTo(x + 0.5, canvas.height);
  }

  for (let y = 0; y <= canvas.height; y += 40) {
    context.moveTo(0, y + 0.5);
    context.lineTo(canvas.width, y + 0.5);
  }

  context.stroke();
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
