const BOARD_SIZE = 15;
const boardElement = document.getElementById('board');
const statusText = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');
const modal = document.getElementById('modal');
const winnerMessage = document.getElementById('winner-message');
const modalRestartBtn = document.getElementById('modal-restart-btn');

let boardState = []; // 0: empty, 1: black, 2: white
let currentPlayer = 1; // 1: black, 2: white
let isGameActive = true;
let lastMove = null; // {row, col}

// 게임 초기화
function initGame() {
    boardState = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));
    currentPlayer = 1;
    isGameActive = true;
    lastMove = null;
    statusText.textContent = '흑돌 차례입니다';
    modal.classList.add('hidden');
    renderBoard();
}

// 보드 렌더링
function renderBoard() {
    boardElement.innerHTML = '';
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // 화점 표시 (3, 7, 11)
            if ((r === 3 || r === 7 || r === 11) && (c === 3 || c === 7 || c === 11)) {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                cell.classList.add('star-point');
                cell.appendChild(dot);
            }

            cell.addEventListener('click', handleCellClick);
            boardElement.appendChild(cell);
        }
    }
}

// 착수 처리
function handleCellClick(e) {
    if (!isGameActive) return;

    // 클릭된 요소가 cell 자체가 아니라 내부 요소(dot 등)일 수 있으므로 closest 사용
    const cell = e.target.closest('.cell');
    if (!cell) return;

    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    // 이미 돌이 있는 경우 무시
    if (boardState[row][col] !== 0) return;

    // 돌 놓기
    placeStone(row, col);

    // 승리 확인
    if (checkWin(row, col)) {
        endGame(currentPlayer);
    } else {
        // 턴 변경
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        statusText.textContent = currentPlayer === 1 ? '흑돌 차례입니다' : '백돌 차례입니다';
    }
}

// 돌 놓기 시각적 처리 및 상태 업데이트
function placeStone(row, col) {
    boardState[row][col] = currentPlayer;
    
    // 이전 마지막 착수 표시 제거
    const prevLastMove = document.querySelector('.stone.last-move');
    if (prevLastMove) {
        prevLastMove.classList.remove('last-move');
    }

    const cellIndex = row * BOARD_SIZE + col;
    const cell = boardElement.children[cellIndex];
    
    const stone = document.createElement('div');
    stone.classList.add('stone');
    stone.classList.add(currentPlayer === 1 ? 'black' : 'white');
    stone.classList.add('last-move');
    
    cell.appendChild(stone);
    lastMove = { row, col };
}

// 승리 판정 알고리즘
function checkWin(row, col) {
    const directions = [
        [0, 1],  // 가로
        [1, 0],  // 세로
        [1, 1],  // 대각선 (좌상-우하)
        [1, -1]  // 대각선 (우상-좌하)
    ];

    for (const [dr, dc] of directions) {
        let count = 1;

        // 정방향 탐색
        for (let i = 1; i < 5; i++) {
            const nr = row + dr * i;
            const nc = col + dc * i;
            if (isValid(nr, nc) && boardState[nr][nc] === currentPlayer) {
                count++;
            } else {
                break;
            }
        }

        // 역방향 탐색
        for (let i = 1; i < 5; i++) {
            const nr = row - dr * i;
            const nc = col - dc * i;
            if (isValid(nr, nc) && boardState[nr][nc] === currentPlayer) {
                count++;
            } else {
                break;
            }
        }

        // 5목 이상이면 승리 (6목도 승리로 처리하는 간단한 룰 적용)
        if (count >= 5) {
            return true;
        }
    }

    return false;
}

function isValid(r, c) {
    return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

// 게임 종료 처리
function endGame(winner) {
    isGameActive = false;
    const winnerName = winner === 1 ? '흑돌' : '백돌';
    statusText.textContent = `${winnerName} 승리!`;
    winnerMessage.textContent = `${winnerName}이(가) 승리했습니다!`;
    modal.classList.remove('hidden');
}

// 이벤트 리스너
restartBtn.addEventListener('click', initGame);
modalRestartBtn.addEventListener('click', initGame);

// 게임 시작
initGame();
