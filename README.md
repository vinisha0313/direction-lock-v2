# Direction Lock

Direction Lock is a dark, arcade-style grid game built with plain HTML, CSS, JavaScript, and the HTML5 Canvas API. Move through each level while adapting to a direction lock: after every successful move, you cannot use that same direction on your next move.

## How to Play

- Reach the glowing goal before the level timer runs out.
- A successful move locks that direction for the next move, so choose a different direction.
- Blocked moves do not change the lock or count as moves.
- Avoid walls and, in Level 2, the moving hazards. Touching a hazard ends the run.
- Use Restart during a level, or Retry after a loss, to reset that level.
- Complete both levels to win.

## Controls

| Action | Controls |
| --- | --- |
| Move one cell | Arrow keys or `W`, `A`, `S`, `D` |
| Move on a phone or touch screen | On-screen arrow buttons |
| Restart the current level | Restart button |
| Toggle sound | Sound On/Off button |

## Levels

| Level | Difficulty | Time | Layout |
| --- | --- | --- | --- |
| Level 1 | Easy | 60 seconds | Walls; no hazards |
| Level 2 | Medium | 45 seconds | More walls and three slow, patrolling hazards |

Level 2 becomes available after completing Level 1. After Level 2, the You Win screen shows your final score and high score.

## Score

The score updates during play: `max(0, seconds remaining × 10 − moves used)`. Your high score is saved in the browser's local storage.

## Run the Game

No dependencies, build step, or installation are required. Open `index.html` in a modern web browser.

Alternatively, from the project folder, start a local static server:

```sh
python -m http.server 8000
```

Then visit <http://localhost:8000>.
