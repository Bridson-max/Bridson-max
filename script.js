const canvas = document.getElementById("board");
const context = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const statusEl = document.getElementById("status");
const restartButton = document.getElementById("restart");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake;
let direction;
let pendingDirection;
let food;
let score;
let bestScore;
let intervalId;
let speed;
let isPaused;
let hasStarted;

const sounds = {
  chomp: new Audio(
    "data:audio/wav;base64,UklGRmQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YUgAAAD//v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+"
  ),
};

const savedBest = window.localStorage.getItem("snake-best");
bestScore = savedBest ? Number(savedBest) : 0;
bestEl.textContent = bestScore;

function resetGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  pendingDirection = { ...direction };
  score = 0;
  speed = 140;
  isPaused = false;
  hasStarted = false;
  placeFood();
  updateScore();
  updateOverlay("Press Enter to start", true);
}

function updateOverlay(message, visible) {
  statusEl.textContent = message;
  overlay.classList.toggle("is-visible", visible);
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    bestEl.textContent = bestScore;
    window.localStorage.setItem("snake-best", bestScore.toString());
  }
}

function placeFood() {
  let newPosition;
  do {
    newPosition = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake.some((segment) => segment.x === newPosition.x && segment.y === newPosition.y));
  food = newPosition;
}

function drawBoard() {
  context.fillStyle = "#0d0f1e";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "rgba(126, 242, 155, 0.08)";
  for (let i = 0; i <= tileCount; i += 1) {
    context.beginPath();
    context.moveTo(i * gridSize, 0);
    context.lineTo(i * gridSize, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, i * gridSize);
    context.lineTo(canvas.width, i * gridSize);
    context.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    context.fillStyle = isHead ? "#7ef29b" : "#4cd67a";
    context.fillRect(
      segment.x * gridSize + 2,
      segment.y * gridSize + 2,
      gridSize - 4,
      gridSize - 4
    );
  });
}

function drawFood() {
  context.fillStyle = "#ff6b6b";
  context.beginPath();
  context.arc(
    food.x * gridSize + gridSize / 2,
    food.y * gridSize + gridSize / 2,
    gridSize / 2.5,
    0,
    Math.PI * 2
  );
  context.fill();
}

function setDirection(nextDirection) {
  if (!hasStarted) {
    startGame();
  }

  if (
    nextDirection.x === -direction.x &&
    nextDirection.y === -direction.y
  ) {
    return;
  }

  pendingDirection = nextDirection;
}

function startGame() {
  if (hasStarted) {
    return;
  }
  hasStarted = true;
  updateOverlay("", false);
  runLoop();
}

function togglePause() {
  if (!hasStarted) {
    return;
  }
  isPaused = !isPaused;
  if (isPaused) {
    updateOverlay("Paused", true);
  } else {
    updateOverlay("", false);
  }
}

function runLoop() {
  clearInterval(intervalId);
  intervalId = setInterval(() => {
    if (!isPaused) {
      update();
      render();
    }
  }, speed);
}

function update() {
  direction = { ...pendingDirection };
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  const hitWall =
    head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    sounds.chomp.currentTime = 0;
    sounds.chomp.play().catch(() => {});
    updateScore();
    placeFood();

    if (speed > 70) {
      speed -= 5;
      runLoop();
    }
  } else {
    snake.pop();
  }
}

function render() {
  drawBoard();
  drawFood();
  drawSnake();
}

function endGame() {
  clearInterval(intervalId);
  hasStarted = false;
  updateOverlay("Game over! Press Enter to play again", true);
}

function handleKeydown(event) {
  switch (event.key) {
    case "ArrowUp":
    case "w":
    case "W":
      setDirection({ x: 0, y: -1 });
      break;
    case "ArrowDown":
    case "s":
    case "S":
      setDirection({ x: 0, y: 1 });
      break;
    case "ArrowLeft":
    case "a":
    case "A":
      setDirection({ x: -1, y: 0 });
      break;
    case "ArrowRight":
    case "d":
    case "D":
      setDirection({ x: 1, y: 0 });
      break;
    case " ":
      event.preventDefault();
      togglePause();
      break;
    case "Enter":
      if (!hasStarted) {
        resetGame();
        startGame();
      }
      break;
    default:
      break;
  }
}

restartButton.addEventListener("click", () => {
  resetGame();
  startGame();
});

window.addEventListener("keydown", handleKeydown);

resetGame();
render();
