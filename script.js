const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const scoreXText = document.getElementById('scoreX');
const scoreOText = document.getElementById('scoreO');
const scoreTieText = document.getElementById('scoreTie');
const confettiCanvas = document.getElementById('confetti');
const ctx = confettiCanvas.getContext('2d');
const winnerMessage = document.getElementById('winnerMessage');

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let running = true;

let scoreX = 0;
let scoreO = 0;
let scoreTie = 0;

const winConditions = [
  [0,1,2],
  [3,4,5],
  [6,7,8],
  [0,3,6],
  [1,4,7],
  [2,5,8],
  [0,4,8],
  [2,4,6]
];

// Initialize game
function initializeGame() {
  cells.forEach(cell => cell.addEventListener('click', cellClicked));
  resetBtn.addEventListener('click', resetGame);
  statusText.textContent = `Player ${currentPlayer}'s turn`;
  running = true;
  board = ["", "", "", "", "", "", "", "", ""];
  cells.forEach(cell => cell.textContent = "");
  winnerMessage.style.opacity = 0;
}

// Handle cell click
function cellClicked() {
  const index = this.getAttribute('data-index');
  if(board[index] !== "" || !running) return;
  updateCell(this, index);
  checkWinner();
}

function updateCell(cell, index) {
  board[index] = currentPlayer;
  cell.textContent = currentPlayer;
}

// Switch players
function changePlayer() {
  currentPlayer = (currentPlayer === "X") ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s turn`;
}

// Check winner or tie
function checkWinner() {
  let roundWon = false;
  for(let i=0; i<winConditions.length; i++){
    const [a,b,c] = winConditions[i];
    if(board[a] === "" || board[b] === "" || board[c] === "") continue;
    if(board[a] === board[b] && board[b] === board[c]){
      roundWon = true;
      break;
    }
  }

  if(roundWon){
    if(currentPlayer === "X") scoreX++;
    else scoreO++;
    updateScores();
    running = false;
    showWinnerMessage(`${currentPlayer} Wins!`);
    launchConfetti();
  } else if(!board.includes("")){
    scoreTie++;
    updateScores();
    running = false;
    showWinnerMessage(`It's a Tie!`);
    launchConfetti();
  } else {
    changePlayer();
  }
}

function updateScores(){
  scoreXText.textContent = scoreX;
  scoreOText.textContent = scoreO;
  scoreTieText.textContent = scoreTie;
}

// Show floating winner message
function showWinnerMessage(message){
  winnerMessage.textContent = message;
  winnerMessage.style.opacity = 1;
  winnerMessage.style.animation = 'bounceFade 1s ease';

  // Make confetti more dynamic
  launchConfetti();

  // Hide after 5 seconds
  setTimeout(()=>{
    winnerMessage.style.opacity = 0;
    winnerMessage.style.animation = 'none';
  }, 5000);
}

// Reset game board
function resetGame(){
  initializeGame();
}

// --------- Confetti effect ----------
confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;

let confettiParticles = [];

function launchConfetti(){
  confettiParticles = [];
  for(let i=0; i<250; i++){ // more particles
    confettiParticles.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random()*8+5,
      d: Math.random()*10+5,
      color: `hsl(${Math.random()*360},100%,50%)`,
      tilt: Math.floor(Math.random()*15)-15,
      tiltAngleIncremental: Math.random() * 0.1 + 0.05,
      tiltAngle: 0
    });
  }
  animateConfetti();
}


function animateConfetti(){
  ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach((p)=>{
    ctx.beginPath();
    ctx.lineWidth = p.r/2;
    ctx.strokeStyle = p.color;
    ctx.moveTo(p.x + p.tilt + p.r/4, p.y);
    ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r/4);
    ctx.stroke();
  });

  updateConfetti();

  if(confettiParticles.length > 0){
    requestAnimationFrame(animateConfetti);
  }
}

function updateConfetti(){
  for(let i=0; i<confettiParticles.length; i++){
    let p = confettiParticles[i];
    p.tiltAngle += p.tiltAngleIncremental;
    p.y += (Math.cos(p.d)+3+p.r/2)/2;
    p.x += Math.sin(p.tiltAngle);
    p.tilt = Math.sin(p.tiltAngle)*15;

    if(p.y > confettiCanvas.height){
      confettiParticles.splice(i,1);
      i--;
    }
  }
}

initializeGame();

// Adjust canvas on window resize
window.addEventListener('resize', ()=>{
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
});
