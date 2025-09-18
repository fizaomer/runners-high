# Endless Runner Game

A complete endless runner game built with HTML5 Canvas and JavaScript, featuring procedural level generation, sprite animation, and power-ups.

## Features

### Core Gameplay
- **Endless Running**: Character continuously runs through procedurally generated terrain
- **Obstacle Avoidance**: Jump over cacti and birds to survive
- **Collectibles**: Gather coins for points with visual feedback
- **Progressive Difficulty**: Game speed increases over time

### Advanced Features
- **Power-up System**: Three different power-ups with unique effects:
  - ⚡ **Speed Boost**: Slows down obstacles relative to player
  - 🛡 **Invincibility**: Pass through obstacles without damage
  - 💰 **Double Score**: Earn double points from coins
- **Procedural Generation**: Infinite terrain with clouds, mountains, and randomized obstacles
- **Sprite Animation**: Smooth character animation with running and jumping poses
- **Particle Effects**: Visual feedback for collisions and collectibles
- **Responsive Design**: Works on desktop and mobile devices

### Technical Implementation
- **Game Engine**: Custom game loop with fixed timestep for consistent gameplay
- **Physics System**: Gravity, jumping, and collision detection
- **Input Handling**: Keyboard and touch controls
- **State Management**: Menu, playing, and game over states
- **Local Storage**: High score persistence
- **Performance Optimized**: Efficient rendering and object pooling

## How to Play

1. Open `index.html` in a web browser
2. Click "Start Game" or press any key to begin
3. Press **SPACE** (or tap on mobile) to jump over obstacles
4. Collect golden coins for points
5. Grab power-ups for special abilities
6. Avoid cacti and birds - they'll end your run!

## Controls

- **Space Bar**: Jump (desktop)
- **Touch**: Jump (mobile)
- **Click**: Navigate menus

## Game Mechanics

### Scoring
- **Coins**: 10 points each (20 with Double Score power-up)
- **Distance**: Score increases based on distance traveled
- **High Score**: Automatically saved and displayed

### Power-ups
- **Duration**: All power-ups last 5 seconds
- **Visual Timer**: Power-up indicator shows remaining time
- **Effects**:
  - Speed Boost makes obstacles move slower
  - Invincibility lets you pass through obstacles
  - Double Score multiplies coin values

### Difficulty Progression
- Game speed gradually increases
- Obstacle spawn rate remains consistent
- Higher speeds require better timing

## File Structure

```
endless-runner/
├── index.html          # Main HTML file
├── styles.css          # Game styling and responsive design
├── game.js            # Complete game implementation
└── README.md          # This file
```

## Technical Details

### Game Engine Architecture
- **Game Class**: Main game controller with state management
- **Player Class**: Character physics and animation
- **Obstacle Class**: Dynamic obstacle spawning and rendering
- **PowerUp Class**: Power-up system with visual effects
- **Background Class**: Parallax scrolling environment
- **Particle Class**: Visual effect system

### Performance Features
- Fixed timestep game loop for consistent 60 FPS
- Object pooling for particles and temporary objects
- Efficient collision detection
- Optimized rendering pipeline

### Browser Compatibility
- Modern browsers with HTML5 Canvas support
- Touch events for mobile devices
- Local storage for high score persistence

## Customization

The game is highly customizable through the `CONFIG` object in `game.js`:

```javascript
const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 400,
    GRAVITY: 0.8,
    JUMP_FORCE: -15,
    GAME_SPEED: 3,
    OBSTACLE_SPAWN_RATE: 0.02,
    // ... more settings
};
```

You can easily modify:
- Game dimensions
- Physics parameters
- Spawn rates
- Visual styling
- Power-up effects

## Learning Outcomes

This project demonstrates:
- **Game Development**: Core game loop, state management, and physics
- **Procedural Generation**: Infinite world creation and object spawning
- **Animation**: Sprite-based character animation and visual effects
- **User Interface**: Responsive design and input handling
- **Performance**: Optimization techniques for smooth gameplay
- **JavaScript**: Object-oriented programming and canvas manipulation

Enjoy your endless running adventure! 🏃‍♂️
