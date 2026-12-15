# Tic Tac Toe

Three in a row. One winner.

## About the Project

Tic Tac Toe is an interactive browser-based game developed
as part of the Milestone 1 Capstone Group Project.

The game features a traditional wooden theme inspired by
physical handcrafted board games. It allows users to play
against another player or challenge a computer opponent
that becomes smarter as the player wins more rounds.

## Features

- Player vs Player mode
- Player vs Computer mode
- Custom player names and symbols
- Automatic win and draw detection
- Intelligent computer opponent
- Progressive difficulty
- Restart, forfeit and new round controls
- Game statistics and match history
- Saved game progress using localStorage
- Wooden tapping sound effects
- Animated winning squares
- Interactive computer reactions
- Responsive mobile design
- Keyboard accessibility

## How to Play

1. Select your preferred game mode.
2. Enter the player names.
3. Choose different playing symbols.
4. Click Start Game.
5. Take turns selecting empty squares.
6. Match three symbols horizontally, vertically
   or diagonally to win.

If all nine squares are occupied without a winner,
the round ends in a draw.

## Difficulty System

The computer has two difficulty levels.

### Easy Mode

The computer randomly selects available squares.

### Hard Mode

Hard mode activates after three wins without a defeat.

The computer attempts to:

- Complete a winning combination.
- Block the player's winning moves.
- Occupy the centre square.
- Prioritize available corner squares.

Draws preserve the player's win streak.
A defeat or forfeit resets the streak.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- DOM Manipulation
- Web Audio API
- Local Storage
- Git and GitHub

## Project Structure

    Tic-Tac-Toe/
    ├── assets/
    │   └── wood.jpg
    ├── index.html
    ├── style.css
    ├── script.js
    └── README.md

## Data Persistence

The game uses browser localStorage to preserve player
details, statistics, match history and ongoing games.

No database, backend server or user account is required.
Saved data is specific to the browser and website address.

## Accessibility

- Keyboard navigation
- Visible focus indicators
- Accessible form labels
- ARIA attributes
- Screen reader game status announcements
- Optional sound effects
- Reduced motion support
- Responsive layouts

## Running the Project Locally

Clone the repository:

    git clone https://github.com/mwitismith-beep/Tic-Tac-Toe.git

Open the project folder in Visual Studio Code.

Open index.html using the Live Server extension.

## Team Members and Assigned Responsibilities

| Member | GitHub | Assigned Role |
|---|---|---|
| BraveBlackWidow | Meshpascal | Group leadership, code review and deployment |
| SmartBrownOrbweaver | mwitismith-beep | Interface design, styling and game logic |
| CuriousMintWidow | Joel61389 | Functionality testing, data persistence review and documentation |

## Version Control

Git and GitHub are used to manage the project's development
through feature branches, meaningful commits and code reviews.

## Credits

Wooden texture sourced from Poly Haven:

https://polyhaven.com/a/wood_table

## Acknowledgements

This project was developed as part of the Milestone 1
Capstone Project to demonstrate practical knowledge of
HTML, CSS, JavaScript, accessibility and version control.