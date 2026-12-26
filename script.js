const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start-button");

startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  gameScreen.hidden = false;
});
