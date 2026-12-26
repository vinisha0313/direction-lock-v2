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
const muteButton = document.querySelector("#mute-button");
const touchControls = document.querySelector("#touch-controls");
const restartButton = document.querySelector("#restart-button");
const nextLevelButton = document.querySelector("#next-level-button");
const levelIntroTitle = document.querySelector("#level-intro-title");
const levelIntroDifficulty = document.querySelector("#level-intro-difficulty");
const levelIntroTime = document.querySelector("#level-intro-time");
const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const directionHud = document.querySelector("#direction-hud");
const lockedDirectionArrow = document.querySelector("#locked-direction-arrow");
const lockedDirectionWord = document.querySelector("#locked-direction-word");
const levelLabel = document.querySelector("#level-label");
const countdownDisplay = document.querySelector("#countdown-display");
const currentScoreDisplay = document.querySelector("#current-score");
const highScoreDisplay = document.querySelector("#high-score");
const completionLevelLabel = document.querySelector("#completion-level-label");
const completionTitle = document.querySelector("#completion-title");
const completionOverlay = document.querySelector("#completion-overlay");
const finalScoreDetails = document.querySelector("#final-score-details");
const finalScoreDisplay = document.querySelector("#final-score");
const finalHighScoreDisplay = document.querySelector("#final-high-score");
const gameOverLevelLabel = document.querySelector("#game-over-level-label");
const gameOverMessage = document.querySelector("#game-over-message");
const gameOverOverlay = document.querySelector("#game-over-overlay");
const retryButton = document.querySelector("#retry-button");
const playAgainButton = document.querySelector("#play-again-button");
const CELL_SIZE = 40;
const BORDER_WIDTH = 4;
const PLAYER_SIZE = 24;
const WALL_INSET = 4;
const HAZARD_STEP_INTERVAL = 900;
const PLAYER_MOVE_DURATION = 160;
// The old key could contain scores saved before a game was completed.
const HIGH_SCORE_STORAGE_KEY = "direction-lock-completed-high-score";
const AUDIO_CUES = {
  move: [
    { frequency: 520, delay: 0, duration: 0.07, waveform: "sine" }
  ],
  blocked: [
    { frequency: 170, delay: 0, duration: 0.12, waveform: "triangle" }
  ],
  win: [
    { frequency: 523, delay: 0, duration: 0.16, waveform: "sine" },
    { frequency: 659, delay: 0.12, duration: 0.16, waveform: "sine" },
    { frequency: 784, delay: 0.24, duration: 0.24, waveform: "sine" }
  ],
  lose: [
    { frequency: 392, delay: 0, duration: 0.18, waveform: "triangle" },
    { frequency: 294, delay: 0.16, duration: 0.18, waveform: "triangle" },
    { frequency: 196, delay: 0.32, duration: 0.28, waveform: "triangle" }
  ]
};
const levels = [
  {
    name: "Level 1",
    difficulty: "Easy",
    timeSeconds: 60,
    start: { column: 2, row: 7 },
    goal: { column: 8, row: 7 },
    walls: [
      { column: 5, row: 7 },
      { column: 4, row: 5 },
      { column: 8, row: 9 },
      { column: 11, row: 4 },
      { column: 12, row: 4 }
    ],
    hazards: []
  },
  {
    name: "Level 2",
    difficulty: "Medium",
    timeSeconds: 45,
    start: { column: 2, row: 7 },
    goal: { column: 12, row: 10 },
    walls: [
      { column: 5, row: 3 },
      { column: 5, row: 4 },
      { column: 5, row: 5 },
      { column: 5, row: 6 },
      { column: 7, row: 6 },
      { column: 8, row: 6 },
      { column: 9, row: 6 },
      { column: 9, row: 8 },
      { column: 9, row: 9 },
      { column: 4, row: 8 },
      { column: 5, row: 8 },
      { column: 6, row: 8 }
    ],
    hazards: [
      {
        path: [
          { column: 7, row: 2 },
          { column: 8, row: 2 },
          { column: 9, row: 2 },
          { column: 10, row: 2 }
        ]
      },
      {
        path: [
          { column: 2, row: 9 },
          { column: 2, row: 10 },
          { column: 2, row: 11 },
          { column: 2, row: 12 }
        ]
      },
      {
        path: [
          { column: 10, row: 12 },
          { column: 11, row: 12 },
          { column: 12, row: 12 },
          { column: 13, row: 12 },
          { column: 14, row: 12 }
        ]
      }
    ]
  }
];
let currentLevelIndex = 0;
let currentLevel = levels[currentLevelIndex];
let pendingLevelIndex = currentLevelIndex;
const playerCell = { ...currentLevel.start };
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
let gameOver = false;
let timerRunning = false;
let timerStartedAt = null;
let timerSecondsRemaining = currentLevel.timeSeconds;
let movesUsed = 0;
let currentScore = 0;
let highScore = loadHighScore();
let currentTutorialStep = 0;
let activeHazards = [];
let lastHazardMoveAt = null;
let playerMovement = null;
let audioContext = null;
let masterGain = null;
let soundMuted = false;
let audioUnavailableReported = false;

highScoreDisplay.textContent = String(highScore);
updateMuteButton();

function updateMuteButton() {
  muteButton.textContent = soundMuted ? "Sound Off" : "Sound On";
  muteButton.setAttribute("aria-pressed", String(soundMuted));
}

// Reuse one Web Audio context and route all cues through the mute gain.
function getAudioContext() {
  if (audioContext !== null) {
    return audioContext;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    if (!audioUnavailableReported) {
      console.error("Web Audio API is not available in this browser.");
      audioUnavailableReported = true;
    }
    return null;
  }

  try {
    audioContext = new AudioContextConstructor();
  } catch (error) {
    console.error("Unable to initialize Web Audio playback.", error);
    return null;
  }
  masterGain = audioContext.createGain();
  masterGain.gain.value = soundMuted ? 0 : 1;
  masterGain.connect(audioContext.destination);
  return audioContext;
}

function resumeAudioContext() {
  if (soundMuted) {
    return;
  }

  const context = getAudioContext();
  if (context !== null && context.state === "suspended") {
    context.resume().catch((error) => {
      console.error("Unable to resume Web Audio playback.", error);
    });
  }
}

// Synthesize a short effect only when audio is enabled and available.
function playSound(cueName) {
  if (soundMuted) {
    return;
  }

  const context = getAudioContext();
  if (context === null) {
    return;
  }
  if (context.state === "closed") {
    console.error("Cannot play sound because the Web Audio context is closed.");
    return;
  }

  const scheduleCue = () => {
    if (soundMuted) {
      return;
    }

    const cueStart = context.currentTime;
    for (const note of AUDIO_CUES[cueName]) {
      const noteStart = cueStart + note.delay;
      const oscillator = context.createOscillator();
      const noteGain = context.createGain();
      oscillator.type = note.waveform;
      oscillator.frequency.setValueAtTime(note.frequency, noteStart);
      noteGain.gain.setValueAtTime(0.0001, noteStart);
      noteGain.gain.exponentialRampToValueAtTime(0.08, noteStart + 0.01);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + note.duration);
      oscillator.connect(noteGain);
      noteGain.connect(masterGain);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + note.duration);
    }
  };

  if (context.state === "suspended") {
    context.resume().then(scheduleCue).catch((error) => {
      console.error("Unable to resume Web Audio playback.", error);
    });
    return;
  }

  scheduleCue();
}

muteButton.addEventListener("click", () => {
  soundMuted = !soundMuted;
  updateMuteButton();
  if (masterGain !== null) {
    masterGain.gain.setValueAtTime(soundMuted ? 0 : 1, audioContext.currentTime);
  }
  if (!soundMuted) {
    resumeAudioContext();
  }
});

function loadHighScore() {
  const storedHighScore = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
  if (storedHighScore === null) {
    return 0;
  }

  const parsedHighScore = Number(storedHighScore);
  if (!Number.isSafeInteger(parsedHighScore) || parsedHighScore < 0) {
    console.error(`Ignoring invalid saved high score: ${storedHighScore}`);
    return 0;
  }

  return parsedHighScore;
}

// Update the live score without treating it as a completed-game record.
function updateScore() {
  currentScore = Math.max(0, timerSecondsRemaining * 10 - movesUsed);
  currentScoreDisplay.textContent = String(currentScore);
}

function saveHighScoreIfBeaten() {
  if (currentScore > highScore) {
    window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(currentScore));
    highScore = currentScore;
    highScoreDisplay.textContent = String(highScore);
  }
}

function updateDirectionHud(direction) {
  if (!direction) {
    lockedDirectionArrow.textContent = "—";
    lockedDirectionWord.textContent = "None";
    return;
  }

  lockedDirectionArrow.textContent = movementDirections[direction].arrow;
  lockedDirectionWord.textContent = movementDirections[direction].label;
}

function animateDirectionHud(className) {
  directionHud.classList.remove("is-flashing", "is-locking");
  void directionHud.offsetWidth;
  directionHud.classList.add(className);
}

function flashDirectionHud() {
  animateDirectionHud("is-flashing");
}

// Animate between logical grid cells without changing collision state.
function getPlayerRenderPosition(timestamp) {
  if (playerMovement === null) {
    return { column: playerCell.column, row: playerCell.row };
  }

  const progress = Math.min(1, (timestamp - playerMovement.startedAt) / PLAYER_MOVE_DURATION);
  const easedProgress = 1 - Math.pow(1 - progress, 3);
  const position = {
    column: playerMovement.from.column
      + (playerMovement.to.column - playerMovement.from.column) * easedProgress,
    row: playerMovement.from.row
      + (playerMovement.to.row - playerMovement.from.row) * easedProgress
  };

  if (progress === 1) {
    playerMovement = null;
  }

  return position;
}

function showTutorialStep() {
  tutorialStepCount.textContent = `Step ${currentTutorialStep + 1} of ${tutorialSteps.length}`;
  tutorialMessage.textContent = tutorialSteps[currentTutorialStep];
  tutorialNextLabel.textContent = currentTutorialStep === tutorialSteps.length - 1
    ? "Start Level"
    : "Next";
}

function showLevelIntro(levelIndex) {
  pendingLevelIndex = levelIndex;
  const pendingLevel = levels[levelIndex];
  levelIntroTitle.textContent = pendingLevel.name;
  levelIntroDifficulty.textContent = pendingLevel.difficulty;
  levelIntroTime.textContent = `${pendingLevel.timeSeconds}s`;
  levelIntroScreen.hidden = false;
}

// Restore the selected level's initial state and clear terminal overlays.
function resetLevelState(levelIndex) {
  currentLevelIndex = levelIndex;
  currentLevel = levels[currentLevelIndex];
  resetHazards();
  movesUsed = 0;
  playerCell.column = currentLevel.start.column;
  playerCell.row = currentLevel.start.row;
  playerMovement = null;
  lockedDirection = null;
  gameCompleted = false;
  gameOver = false;
  completionOverlay.hidden = true;
  gameOverOverlay.hidden = true;
  nextLevelButton.hidden = true;
  playAgainButton.hidden = true;
  finalScoreDetails.hidden = true;
  touchControls.hidden = true;
  restartButton.hidden = false;
  directionHud.classList.remove("is-flashing", "is-locking");
  updateDirectionHud(lockedDirection);
  levelLabel.textContent = currentLevel.name;
  const arenaContents = currentLevel.hazards.length > 0
    ? "player, goal, and moving hazards"
    : "player and goal";
  canvas.setAttribute("aria-label", `${currentLevel.name} arena with ${arenaContents}`);
}

// Leave the briefing/tutorial and start a fresh timed run.
function startLevel(levelIndex) {
  resetLevelState(levelIndex);
  touchControls.hidden = false;
  resetCountdown();
  levelIntroScreen.hidden = true;
  tutorialScreen.hidden = true;
  gameScreen.hidden = false;
  gameStarted = true;
  startGameLoop();
}

// Render the level and the player's interpolated position.
function drawArena(timestamp) {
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

  for (const wall of currentLevel.walls) {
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

  const startX = currentLevel.start.column * CELL_SIZE;
  const startY = currentLevel.start.row * CELL_SIZE;
  context.fillStyle = "rgb(119 224 204 / 10%)";
  context.fillRect(startX + 2, startY + 2, CELL_SIZE - 4, CELL_SIZE - 4);

  const goalX = currentLevel.goal.column * CELL_SIZE;
  const goalY = currentLevel.goal.row * CELL_SIZE;
  const goalPulse = (Math.sin(timestamp / 220) + 1) / 2;
  context.save();
  context.shadowColor = "#ffc857";
  context.shadowBlur = 14 + goalPulse * 12;
  context.fillStyle = `rgb(255 200 87 / ${8 + goalPulse * 8}%)`;
  context.fillRect(goalX + 2, goalY + 2, CELL_SIZE - 4, CELL_SIZE - 4);
  context.strokeStyle = "#ffc857";
  context.lineWidth = 1.5 + goalPulse;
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

  for (const hazard of activeHazards) {
    const cell = hazard.path[hazard.pathIndex];
    const centerX = cell.column * CELL_SIZE + CELL_SIZE / 2;
    const centerY = cell.row * CELL_SIZE + CELL_SIZE / 2;
    context.save();
    context.shadowColor = "#ff4655";
    context.shadowBlur = 12;
    context.fillStyle = "#ff4655";
    context.beginPath();
    context.arc(centerX, centerY, 11, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  const playerOffset = (CELL_SIZE - PLAYER_SIZE) / 2;
  const playerPosition = getPlayerRenderPosition(timestamp);
  context.fillStyle = "#77e0cc";
  context.fillRect(
    playerPosition.column * CELL_SIZE + playerOffset,
    playerPosition.row * CELL_SIZE + playerOffset,
    PLAYER_SIZE,
    PLAYER_SIZE
  );
}

// Advance patrols on their fixed paths and check for player collisions.
function updateHazards(timestamp) {
  if (activeHazards.length === 0) {
    return;
  }

  if (lastHazardMoveAt === null) {
    lastHazardMoveAt = timestamp;
    return;
  }

  if (timestamp - lastHazardMoveAt < HAZARD_STEP_INTERVAL) {
    return;
  }

  lastHazardMoveAt = timestamp;
  for (const hazard of activeHazards) {
    let nextIndex = hazard.pathIndex + hazard.step;
    if (nextIndex < 0 || nextIndex >= hazard.path.length) {
      hazard.step *= -1;
      nextIndex = hazard.pathIndex + hazard.step;
    }
    hazard.pathIndex = nextIndex;
  }

  if (playerTouchesHazard()) {
    showGameOver();
  }
}

function resetHazards() {
  activeHazards = currentLevel.hazards.map((hazard) => ({
    path: hazard.path,
    pathIndex: 0,
    step: 1
  }));
  lastHazardMoveAt = null;
}

function playerTouchesHazard() {
  return activeHazards.some((hazard) => {
    const cell = hazard.path[hazard.pathIndex];
    return cell.column === playerCell.column && cell.row === playerCell.row;
  });
}

// Stop the countdown and present a single terminal loss state.
function showGameOver(message = "Game Over") {
  if (gameOver) {
    return;
  }

  gameOver = true;
  timerRunning = false;
  completionOverlay.hidden = true;
  touchControls.hidden = true;
  nextLevelButton.hidden = true;
  restartButton.hidden = true;
  gameOverLevelLabel.textContent = currentLevel.name;
  gameOverMessage.textContent = message;
  gameOverOverlay.hidden = false;
  playSound("lose");
}

// Reset the level timer, optionally keeping it paused on an intro screen.
function resetCountdown(startTimer = true) {
  timerSecondsRemaining = currentLevel.timeSeconds;
  timerStartedAt = startTimer ? performance.now() : null;
  timerRunning = startTimer;
  countdownDisplay.textContent = `${timerSecondsRemaining}s`;
  updateScore();
}

// Recompute time remaining and transition to Time Up at zero.
function updateCountdown(timestamp) {
  if (!timerRunning) {
    return;
  }

  const elapsed = Math.max(0, timestamp - timerStartedAt);
  const secondsRemaining = Math.max(
    0,
    Math.ceil((currentLevel.timeSeconds * 1000 - elapsed) / 1000)
  );

  if (secondsRemaining !== timerSecondsRemaining) {
    timerSecondsRemaining = secondsRemaining;
    countdownDisplay.textContent = `${timerSecondsRemaining}s`;
    updateScore();
  }

  if (secondsRemaining === 0) {
    showGameOver("Time Up");
  }
}

// Advance one frame and stop requesting frames once gameplay is inactive.
function gameLoop(timestamp) {
  if (!gameStarted) {
    gameLoopRunning = false;
    return;
  }

  if (!gameCompleted && !gameOver) {
    updateCountdown(timestamp);
    if (!gameOver) {
      updateHazards(timestamp);
    }
  }

  drawArena(timestamp);
  if ((gameCompleted || gameOver) && playerMovement === null) {
    gameLoopRunning = false;
    return;
  }

  window.requestAnimationFrame(gameLoop);
}

// Guard the animation loop against duplicate starts.
function startGameLoop() {
  if (gameLoopRunning) {
    return;
  }

  gameLoopRunning = true;
  window.requestAnimationFrame(gameLoop);
}

// Restore this level and restart its timer without changing the high score.
function restartLevel() {
  resetLevelState(currentLevelIndex);
  touchControls.hidden = false;
  resetCountdown();
  startGameLoop();
}

startButton.addEventListener("click", () => {
  resumeAudioContext();
  titleScreen.hidden = true;
  showLevelIntro(0);
});

levelStartButton.addEventListener("click", () => {
  levelIntroScreen.hidden = true;
  if (pendingLevelIndex === 0) {
    tutorialScreen.hidden = false;
    currentTutorialStep = 0;
    showTutorialStep();
    return;
  }

  startLevel(pendingLevelIndex);
});

tutorialNextButton.addEventListener("click", () => {
  if (currentTutorialStep < tutorialSteps.length - 1) {
    currentTutorialStep += 1;
    showTutorialStep();
    return;
  }

  tutorialScreen.hidden = true;
  startLevel(pendingLevelIndex);
});

restartButton.addEventListener("click", restartLevel);
retryButton.addEventListener("click", restartLevel);

for (const button of touchControls.querySelectorAll(".touch-control")) {
  button.addEventListener("click", () => {
    attemptMove(button.dataset.direction);
  });
}

nextLevelButton.addEventListener("click", () => {
  gameScreen.hidden = true;
  completionOverlay.hidden = true;
  showLevelIntro(1);
});

playAgainButton.addEventListener("click", () => {
  gameStarted = false;
  resetLevelState(0);
  resetCountdown(false);
  gameScreen.hidden = true;
  showLevelIntro(0);
});

// Apply keyboard and touch input through the same direction-lock rules.
function attemptMove(direction, isRepeat = false) {
  if (!gameStarted) {
    return;
  }

  const now = performance.now();
  updateCountdown(now);

  if (isRepeat || gameCompleted || gameOver) {
    return;
  }

  if (direction === lockedDirection) {
    flashDirectionHud();
    playSound("blocked");
    return;
  }

  const movement = movementDirections[direction];
  const nextColumn = playerCell.column + movement.column;
  const nextRow = playerCell.row + movement.row;
  const columnCount = canvas.width / CELL_SIZE;
  const rowCount = canvas.height / CELL_SIZE;

  if (nextColumn < 0 || nextColumn >= columnCount || nextRow < 0 || nextRow >= rowCount) {
    playSound("blocked");
    return;
  }

  if (currentLevel.walls.some((wall) => wall.column === nextColumn && wall.row === nextRow)) {
    playSound("blocked");
    return;
  }

  const movementStart = getPlayerRenderPosition(now);
  playerCell.column = nextColumn;
  playerCell.row = nextRow;
  playerMovement = {
    from: movementStart,
    to: { column: nextColumn, row: nextRow },
    startedAt: now
  };
  movesUsed += 1;
  lockedDirection = direction;
  updateDirectionHud(lockedDirection);
  animateDirectionHud("is-locking");
  updateScore();
  playSound("move");

  if (playerTouchesHazard()) {
    showGameOver();
    return;
  }

  if (nextColumn === currentLevel.goal.column && nextRow === currentLevel.goal.row) {
    gameCompleted = true;
    timerRunning = false;
    completionLevelLabel.textContent = currentLevel.name;
    const isFinalLevel = currentLevelIndex === levels.length - 1;
    completionTitle.textContent = isFinalLevel ? "You Win" : "Level Complete";
    finalScoreDetails.hidden = !isFinalLevel;
    nextLevelButton.hidden = isFinalLevel;
    playAgainButton.hidden = !isFinalLevel;
    if (isFinalLevel) {
      saveHighScoreIfBeaten();
      finalScoreDisplay.textContent = String(currentScore);
      finalHighScoreDisplay.textContent = String(highScore);
    }
    completionOverlay.hidden = false;
    touchControls.hidden = true;
    playSound("win");
  }
}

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

  attemptMove(direction, event.repeat);
});
