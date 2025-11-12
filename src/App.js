import { useState } from 'react';

// ==========================================================
// 1. Square Component (The smallest building block)
// ==========================================================
function Square({ value, onSquareClick, className }) {
  // className is used for feature 4 (highlighting winning squares)
  return (
    <button className={`square ${className}`} onClick={onSquareClick}>
      {value}
    </button>
  );
}

// ==========================================================
// 2. Board Component (Renders the 3x3 grid)
// ==========================================================
function Board({ xIsNext, squares, onPlay }) {
  // Calculate winner and winning line
  const winnerInfo = calculateWinner(squares);
  const winner = winnerInfo ? winnerInfo.winner : null;

  function handleClick(i) {
    // If there's a winner or the square is already filled, ignore the click
    if (winner || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares, i); // Pass the new board state and the index of the move
  }

  // Feature 4: Determine the game status (Winner/Draw/Next Player)
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else if (squares.every(Boolean)) {
    // Check for Draw (all squares filled and no winner)
    status = 'Result: Draw!';
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  // Feature 2: Use two loops to create the squares dynamically
  const board = [];
  for (let row = 0; row < 3; row++) {
    const squaresInRow = [];
    for (let col = 0; col < 3; col++) {
      const i = row * 3 + col; // Calculate the index (0 to 8)
      
      // Feature 4: Check if the current square is part of the winning line
      const isWinningSquare = winnerInfo && winnerInfo.line.includes(i);

      squaresInRow.push(
        <Square
          key={i}
          value={squares[i]}
          onSquareClick={() => handleClick(i)}
          className={isWinningSquare ? 'highlight-square' : ''} // Apply highlight class
        />
      );
    }
    board.push(
      <div key={row} className="board-row">
        {squaresInRow}
      </div>
    );
  }

  return (
    <>
      <div className="status">{status}</div>
      {board}
    </>
  );
}

// ==========================================================
// 3. Game Component (Manages state and history)
// ==========================================================
export default function Game() {
  const [history, setHistory] = useState([
    { squares: Array(9).fill(null), location: null }
  ]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true); // Feature 3: Sort state

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove].squares;

  function handlePlay(nextSquares, locationIndex) {
    // Feature 5: Calculate (row, col) location
    const row = Math.floor(locationIndex / 3) + 1;
    const col = (locationIndex % 3) + 1;

    const nextHistory = [
      ...history.slice(0, currentMove + 1),
      { squares: nextSquares, location: `${row}, ${col}` } // Store location
    ];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  // Feature 3: Determine the history array based on the sorting state
  const sortedHistory = isAscending ? history : history.slice().reverse();

  const moves = sortedHistory.map((step, index) => {
    // Determine the actual move number regardless of sorting order
    const move = isAscending
      ? index
      : history.length - 1 - index;

    let description;

    if (move === currentMove) {
      // Feature 1: Current Move Display - Bold text, no button
      description = move === 0 ? 'You are at game start' : 'You are at move #' + move;
      return (
        <li key={move}>
          <b>{description}</b>
        </li>
      );
    }

    // Feature 5: Display location in the description
    const location = step.location ? ` (${step.location})` : '';

    if (move > 0) {
      description = 'Go to move #' + move + location;
    } else {
      description = 'Go to game start' + location;
    }

    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board
          xIsNext={xIsNext}
          squares={currentSquares}
          onPlay={handlePlay}
        />
      </div>
      <div className="game-info">
        {/* Feature 3: Sort Toggle Button */}
        <button 
          onClick={() => setIsAscending(!isAscending)}
          className="sort-toggle-button"
        >
          {isAscending ? 'Sort Descending' : 'Sort Ascending'}
        </button>
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

// ==========================================================
// 4. Helper Function (Calculates the winner)
// ==========================================================
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      // Return both the winner ('X' or 'O') and the winning line indices (Feature 4)
      return { winner: squares[a], line: lines[i] };
    }
  }
  return null;
}