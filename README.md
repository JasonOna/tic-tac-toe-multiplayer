# Tic-Tac-Toe Multiplayer

A multiplayer Tic-Tac-Toe game that allows two players to compete in real-time. The game is built with a focus on simplicity, responsiveness, and scalability.

## Features

- Real-time multiplayer gameplay.
- Interactive and responsive user interface.
- Cross-platform compatibility.
- Scalable backend to support multiple concurrent games.

## Design Details

### Architecture

The project follows a client-server architecture:
- **Frontend**: Built with vanilla javascript, it handles the user interface and communicates with the backend via WebSocket.
- **Backend**: Developed using Node.js with Express, it manages game logic, player sessions, and real-time communication.

### Real-Time Communication

The game uses WebSockets for real-time communication between players. This ensures low latency and a seamless gaming experience.

### Game Logic

The game logic is implemented on the server to prevent cheating. The server validates all moves and determines the game outcome.

### Class Design

The following diagram illustrates the class design for the project:

```plaintext
+----------------------+       +-------------------+
|    Player            |<----->|   Game            |
+----------------------+       +-------------------+
| - id: string         |       | + gameState()     |
| - name: string       |       | + gameError()     |
| + makeMove(position) |       | + playerAssigned()|
| + joinGame()         |       |                   |
| + resetGame()        |       |                   |
+----------------------+       +-------------------+
```

- **GameManager**: Manages the lifecycle of games, including creation, joining, and validating moves.
- **Player**: Represents a player in the game, including their ID and name.
- **GameBoard**: Represents the game board and contains methods for making moves and checking the winner.

### Sequence Diagram

The following sequence diagram shows the flow of a player making a move:

```plaintext
Player          Socket             Game
  |               |                 |
  |  makeMove     |                 |
  | ------------->|                 |
  |               |    makeMove ()  |
  |               |---------------> |
  |               |                 | checkWinner()
  |               |                 |--------------
  |               |                 |             |
  |               |                 |<-------------
  |               |     result      |
  |  gameState    |<----------------|
  |<--------------|                 |
```

- The `Player` emits `makeMove(position)` on the `socket`.
- The `Game` validates the move, updates the board, and checks for a winner.
- The result is returned to the `Player`.

## Setup Instructions

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/tic-tac-toe-multiplayer.git
   cd tic-tac-toe-multiplayer
   ```

1. Install dependencies:

   ```bash
   yarn install
   ```

1. Start:

   ```bash
   yarn start
   ```

1. Open the game in your browser at `http://localhost:3000`.

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

## License

This project is licensed under the [MIT License](LICENSE).
