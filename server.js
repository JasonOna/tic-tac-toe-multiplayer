const express = require('express');
const { createServer } = require('http');
const socketIo = require('socket.io');

const app = express();
const server = createServer(app);
const io = socketIo(server);

// Serve static files
app.use(express.static('public'));

// Game state management
class Game {
  constructor() {
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.players = {};
    this.gameOver = false;
    this.winner = null;
  }

  addPlayer(playerId, playerSymbol) {
    this.players[playerId] = {
      symbol: playerSymbol,
      id: playerId,
    };
  }

  removePlayer(playerId) {
    delete this.players[playerId];
  }

  makeMove(playerId, position) {
    // Validate move
    if (this.gameOver) {
      return {success: false, error: 'Game is over'};
    }

    if (this.board[position] !== null) {
      return {success: false, error: 'Position taken'};
    }

    if (this.players[playerId].symbol !== this.currentPlayer) {
      return {success: false, error: 'Not your turn'};
    }

    // Make the move
    this.board[position] = this.currentPlayer;

    // Check for winner
    this.winner = this.checkWinner();
    if (this.winner || this.board.every(cell => cell !== null)) {
      this.gameOver = true;
    }

    // Switch turns
    this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';

    return {success: true};
  }

  checkWinner() {
    const winPatterns = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8], // Rows
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8], // Columns
      [0, 4, 8],
      [2, 4, 6], // Diagonals
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return this.board[a];
      }
    }

    return null;
  }

  getState() {
    return {
      board: this.board,
      currentPlayer: this.currentPlayer,
      gameOver: this.gameOver,
      winner: this.winner,
      playerCount: Object.keys(this.players).length,
    };
  }

  reset() {
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.gameOver = false;
    this.winner = null;
  }
}

// Game instance
const game = new Game();

// Socket.io connection handling
io.on('connection', socket => {
  console.log(`Player ${socket.id} connected`);

  // Handle player joining
  socket.on('joinGame', () => {
    const playerCount = Object.keys(game.players).length;

    if (playerCount >= 2) {
      socket.emit('gameError', 'Game is full');
      return;
    }

    const playerSymbol = playerCount === 0 ? 'X' : 'O';
    game.addPlayer(socket.id, playerSymbol);

    socket.emit('playerAssigned', {
      symbol: playerSymbol,
      playerId: socket.id,
    });

    // Broadcast updated game state to all players
    io.emit('gameState', game.getState());

    console.log(`Player ${socket.id} joined as ${playerSymbol}`);
  });

  // Handle moves
  socket.on('makeMove', position => {
    const result = game.makeMove(socket.id, position);

    if (result.success) {
      // Broadcast the updated game state to all players
      io.emit('gameState', game.getState());
      console.log(`Player ${socket.id} made move at position ${position}`);
    } else {
      socket.emit('moveError', result.error);
    }
  });

  // Handle game reset
  socket.on('resetGame', () => {
    game.reset();
    io.emit('gameState', game.getState());
    console.log('Game reset');
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    game.removePlayer(socket.id);
    console.log(`Player ${socket.id} disconnected`);

    // If a player leaves, reset the game
    if (Object.keys(game.players).length < 2) {
      game.reset();
    }

    io.emit('gameState', game.getState());
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
