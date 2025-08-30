class TicTacToeClient {
  constructor() {
    this.socket = io();
    this.playerSymbol = null;
    this.playerId = null;
    this.isMyTurn = false;

    this.initializeElements();
    this.setupSocketListeners();
    this.setupGameBoard();

    // Join the game immediately
    this.socket.emit('joinGame');
  }

  initializeElements() {
    this.gameBoard = document.getElementById('gameBoard');
    this.playerInfo = document.getElementById('player-info');
    this.gameStatus = document.getElementById('game-status');
    this.resetButton = document.getElementById('resetButton');
    this.statusIndicator = document.getElementById('statusIndicator');
    this.statusText = document.getElementById('statusText');
    this.cells = document.querySelectorAll('.cell');
  }

  setupSocketListeners() {
    // Connection status
    this.socket.on('connect', () => {
      this.updateConnectionStatus(true);
    });

    this.socket.on('disconnect', () => {
      this.updateConnectionStatus(false);
    });

    // Game events
    this.socket.on('playerAssigned', data => {
      this.playerSymbol = data.symbol;
      this.playerId = data.playerId;
      this.playerInfo.textContent = `You are player ${this.playerSymbol}`;
    });

    this.socket.on('gameState', gameState => {
      this.updateGameState(gameState);
    });

    this.socket.on('moveError', error => {
      this.showError(error);
    });

    this.socket.on('gameError', error => {
      this.showError(error);
    });
  }

  setupGameBoard() {
    this.cells.forEach((cell, index) => {
      cell.addEventListener('click', () => {
        if (this.isMyTurn && !cell.textContent) {
          this.makeMove(index);
        }
      });
    });

    this.resetButton.addEventListener('click', () => {
      this.socket.emit('resetGame');
    });
  }

  makeMove(position) {
    this.socket.emit('makeMove', position);
  }

  updateGameState(gameState) {
    // Update board
    gameState.board.forEach((cell, index) => {
      const cellElement = this.cells[index];
      cellElement.textContent = cell || '';
      cellElement.className = `cell ${cell ? cell.toLowerCase() : ''}`;
    });

    // Update game status
    this.isMyTurn = gameState.currentPlayer === this.playerSymbol && !gameState.gameOver;

    // Update UI based on game state
    if (gameState.playerCount < 2) {
      this.gameStatus.textContent = 'Waiting for another player...';
      this.disableBoard();
    } else if (gameState.gameOver) {
      if (gameState.winner) {
        if (gameState.winner === this.playerSymbol) {
          this.gameStatus.innerHTML = '<span class="winner">You won! 🎉</span>';
        } else {
          this.gameStatus.innerHTML = '<span class="error">You lost 😞</span>';
        }
      } else {
        this.gameStatus.textContent = 'It\'s a tie! 🤝';
      }

      this.disableBoard();
    } else if (this.isMyTurn) {
      this.gameStatus.textContent = 'Your turn!';
      this.enableBoard();
    } else {
      this.gameStatus.textContent = `Player ${gameState.currentPlayer}'s turn`;
      this.disableBoard();
    }
  }

  enableBoard() {
    this.cells.forEach(cell => {
      if (!cell.textContent) {
        cell.classList.remove('disabled');
      }
    });
  }

  disableBoard() {
    this.cells.forEach(cell => {
      cell.classList.add('disabled');
    });
  }

  updateConnectionStatus(connected) {
    if (connected) {
      this.statusIndicator.classList.add('connected');
      this.statusText.textContent = 'Connected';
    } else {
      this.statusIndicator.classList.remove('connected');
      this.statusText.textContent = 'Disconnected';
      this.gameStatus.textContent = 'Connection lost...';
    }
  }

  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;

    const container = document.querySelector('.container');
    container.insertBefore(errorDiv, this.gameBoard);

    setTimeout(() => {
      errorDiv.remove();
    }, 3000);
  }
}

// Start the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
  new TicTacToeClient();
});
