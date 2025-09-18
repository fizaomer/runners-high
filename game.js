// Game Configuration
const CONFIG = {
    GROUND_HEIGHT: 50,
    GRAVITY: 0.6,
    JUMP_FORCE: -16,
    GAME_SPEED: 3,
    OBSTACLE_SPAWN_RATE: 0.02,
    COIN_SPAWN_RATE: 0.01,
    POWERUP_SPAWN_RATE: 0.005,
    POWERUP_DURATION: 5000 // 5 seconds
};

// Game State
const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    GAME_OVER: 'game_over'
};

// Power-up Types
const PowerUpType = {
    SPEED_BOOST: 'speed_boost',
    INVINCIBILITY: 'invincibility',
    DOUBLE_SCORE: 'double_score'
};

// Theme Types
const ThemeType = {
    DESERT: 'desert',
    CITY: 'city',
    SPACE: 'space'
};

// Theme Configuration
const THEME_CONFIG = {
    [ThemeType.DESERT]: {
        name: 'Desert',
        background: ['#F4A460', '#DEB887', '#D2B48C'],
        sky: '#87CEEB',
        ground: '#8B4513',
        obstacles: ['cactus', 'bird'],
        coins: { color: '#FFD700', pattern: 'scattered' },
        transitionTime: 2000
    },
    [ThemeType.CITY]: {
        name: 'City',
        background: ['#696969', '#A9A9A9', '#D3D3D3'],
        sky: '#4682B4',
        ground: '#2F4F4F',
        obstacles: ['car', 'building'],
        coins: { color: '#FFD700', pattern: 'line' },
        transitionTime: 2000
    },
    [ThemeType.SPACE]: {
        name: 'Space',
        background: ['#191970', '#000080', '#4169E1'],
        sky: '#000011',
        ground: '#4B0082',
        obstacles: ['asteroid', 'alien'],
        coins: { color: '#00FFFF', pattern: 'spiral' },
        transitionTime: 2000
    }
};

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas to full screen
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        this.state = GameState.MENU;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('highScore')) || 0;
        this.gameSpeed = CONFIG.GAME_SPEED;
        
        // Theme system
        this.currentTheme = ThemeType.DESERT;
        this.themeStartTime = 0;
        this.themeDuration = 30000; // 30 seconds
        this.isTransitioning = false;
        this.transitionProgress = 0;
        
        // Game objects
        this.player = null;
        this.obstacles = [];
        this.coins = [];
        this.powerups = [];
        this.particles = [];
        this.background = null;
        
        // Input handling
        this.keys = {};
        this.setupEventListeners();
        
        // Game loop
        this.lastTime = 0;
        this.accumulator = 0;
        this.fixedTimeStep = 1000 / 60; // 60 FPS
        
        // Power-up system
        this.activePowerUp = null;
        this.powerUpEndTime = 0;
        
        this.init();
    }
    
    init() {
        this.player = new Player(100, this.canvas.height - CONFIG.GROUND_HEIGHT - 40);
        this.background = new Background();
        this.updateUI();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.state === GameState.PLAYING) {
                    this.player.jump();
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // UI buttons
        document.getElementById('startButton').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restartButton').addEventListener('click', () => {
            this.restartGame();
        });
        
        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.state === GameState.PLAYING) {
                this.player.jump();
            }
        });
        
        // Window resize handler
        window.addEventListener('resize', () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        });
    }
    
    startGame() {
        console.log('Starting game...');
        this.state = GameState.PLAYING;
        this.score = 0;
        this.gameSpeed = CONFIG.GAME_SPEED;
        this.obstacles = [];
        this.coins = [];
        this.powerups = [];
        this.particles = [];
        this.activePowerUp = null;
        this.player.reset();
        
        // Reset theme system
        this.currentTheme = ThemeType.DESERT;
        this.themeStartTime = Date.now();
        this.isTransitioning = false;
        this.transitionProgress = 0;
        
        document.getElementById('gameMenu').style.display = 'none';
        document.getElementById('gameOver').style.display = 'none';
        this.updateUI();
        console.log('Game started successfully');
    }
    
    restartGame() {
        this.startGame();
    }
    
    gameOver() {
        this.state = GameState.GAME_OVER;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore.toString());
        }
        
        document.getElementById('gameOver').style.display = 'block';
        document.getElementById('finalScore').textContent = this.score;
        this.updateUI();
    }
    
    update(deltaTime) {
        if (this.state !== GameState.PLAYING) return;
        
        // Update player
        this.player.update(deltaTime);
        
        // Update obstacles
        this.obstacles.forEach(obstacle => obstacle.update(deltaTime));
        this.obstacles = this.obstacles.filter(obstacle => obstacle.x > -obstacle.width);
        
        // Update coins
        this.coins.forEach(coin => coin.update(deltaTime));
        this.coins = this.coins.filter(coin => coin.x > -coin.width);
        
        // Update power-ups
        this.powerups.forEach(powerup => powerup.update(deltaTime));
        this.powerups = this.powerups.filter(powerup => powerup.x > -powerup.width);
        
        // Update particles
        this.particles.forEach(particle => particle.update(deltaTime));
        this.particles = this.particles.filter(particle => particle.life > 0);
        
        // Spawn objects
        this.spawnObjects();
        
        // Check collisions
        this.checkCollisions();
        
        // Update power-up timer
        this.updatePowerUp();
        
        // Update score
        this.score += Math.floor(this.gameSpeed * deltaTime * 0.01);
        this.updateUI();
        
        // Check theme switching
        this.updateTheme(deltaTime);
        
        // Increase difficulty
        this.gameSpeed += deltaTime * 0.0001;
    }
    
    updateTheme(deltaTime) {
        const currentTime = Date.now();
        const timeInTheme = currentTime - this.themeStartTime;
        
        if (timeInTheme >= this.themeDuration && !this.isTransitioning) {
            this.startThemeTransition();
        }
        
        if (this.isTransitioning) {
            this.transitionProgress += deltaTime / THEME_CONFIG[this.currentTheme].transitionTime;
            if (this.transitionProgress >= 1) {
                this.completeThemeTransition();
            }
        }
    }
    
    startThemeTransition() {
        this.isTransitioning = true;
        this.transitionProgress = 0;
        
        // Clear existing obstacles and coins for smooth transition
        this.obstacles = [];
        this.coins = [];
        
        // Subtle transition particles (fewer and smaller)
        for (let i = 0; i < 5; i++) {
            this.particles.push(new Particle(
                Math.random() * CONFIG.CANVAS_WIDTH,
                Math.random() * CONFIG.CANVAS_HEIGHT,
                '#ffffff',
                1
            ));
        }
    }
    
    completeThemeTransition() {
        this.isTransitioning = false;
        this.transitionProgress = 0;
        
        // Switch to next theme
        const themes = Object.values(ThemeType);
        const currentIndex = themes.indexOf(this.currentTheme);
        this.currentTheme = themes[(currentIndex + 1) % themes.length];
        
        // Reset theme timer
        this.themeStartTime = Date.now();
        
        // Theme transition completed - no popup needed
    }
    

    spawnObjects() {
        // Spawn obstacles with proper spacing
        if (Math.random() < CONFIG.OBSTACLE_SPAWN_RATE) {
            // Check if we can safely spawn a new obstacle
            const minDistance = 200; // Minimum distance between obstacles
            const canSpawn = this.obstacles.length === 0 || 
                           this.obstacles[this.obstacles.length - 1].x < this.canvas.width - minDistance;
            
            if (canSpawn) {
                // Get theme-specific obstacles
                const themeObstacles = THEME_CONFIG[this.currentTheme].obstacles;
                const obstacleType = themeObstacles[Math.floor(Math.random() * themeObstacles.length)];
                this.obstacles.push(new Obstacle(obstacleType, this.canvas.width + 50));
            }
        }
        
        // Spawn coins with theme-specific patterns
        if (Math.random() < CONFIG.COIN_SPAWN_RATE) {
            const coinConfig = THEME_CONFIG[this.currentTheme].coins;
            let coinY = this.canvas.height - CONFIG.GROUND_HEIGHT - 100 - Math.random() * 100;
            
            // Theme-specific coin patterns
            if (coinConfig.pattern === 'line') {
                // Spawn coins in a horizontal line (city theme)
                for (let i = 0; i < 3; i++) {
                    this.coins.push(new Coin(this.canvas.width + 50 + (i * 30), coinY, coinConfig.color));
                }
            } else if (coinConfig.pattern === 'spiral') {
                // Spawn coins in a spiral pattern (space theme)
                for (let i = 0; i < 4; i++) {
                    const angle = (i / 4) * Math.PI * 2;
                    const radius = 40;
                    this.coins.push(new Coin(
                        this.canvas.width + 50 + Math.cos(angle) * radius,
                        coinY + Math.sin(angle) * radius,
                        coinConfig.color
                    ));
                }
            } else {
                // Default scattered pattern (desert theme)
                this.coins.push(new Coin(this.canvas.width + 50, coinY, coinConfig.color));
            }
        }
        
        // Spawn power-ups
        if (Math.random() < CONFIG.POWERUP_SPAWN_RATE && !this.activePowerUp) {
            const powerUpTypes = Object.values(PowerUpType);
            const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
            this.powerups.push(new PowerUp(randomType, this.canvas.width + 50, 
                this.canvas.height - CONFIG.GROUND_HEIGHT - 80));
        }
    }
    
    checkCollisions() {
        // Check obstacle collisions
        this.obstacles.forEach(obstacle => {
            if (this.collisionDetection(this.player, obstacle)) {
                if (this.activePowerUp === PowerUpType.INVINCIBILITY) {
                    // Player is invincible, destroy obstacle and create particles
                    this.createExplosionParticles(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2);
                    obstacle.x = -1000; // Remove obstacle
                } else {
                    this.gameOver();
                }
            }
        });
        
        // Check coin collisions
        this.coins.forEach((coin, index) => {
            if (this.collisionDetection(this.player, coin)) {
                this.score += this.activePowerUp === PowerUpType.DOUBLE_SCORE ? 20 : 10;
                this.createCoinParticles(coin.x + coin.width / 2, coin.y + coin.height / 2);
                this.coins.splice(index, 1);
            }
        });
        
        // Check power-up collisions
        this.powerups.forEach((powerup, index) => {
            if (this.collisionDetection(this.player, powerup)) {
                this.activatePowerUp(powerup.type);
                this.createPowerUpParticles(powerup.x + powerup.width / 2, powerup.y + powerup.height / 2);
                this.powerups.splice(index, 1);
            }
        });
    }
    
    collisionDetection(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
    
    activatePowerUp(type) {
        this.activePowerUp = type;
        this.powerUpEndTime = Date.now() + CONFIG.POWERUP_DURATION;
        
        const powerupText = {
            [PowerUpType.SPEED_BOOST]: 'Speed Boost!',
            [PowerUpType.INVINCIBILITY]: 'Invincibility!',
            [PowerUpType.DOUBLE_SCORE]: 'Double Score!'
        };
        
        document.getElementById('powerupText').textContent = powerupText[type];
        document.getElementById('powerupIndicator').style.display = 'block';
        
        // Apply power-up effects
        if (type === PowerUpType.SPEED_BOOST) {
            this.gameSpeed *= 0.7; // Slow down obstacles relative to player
        }
    }
    
    updatePowerUp() {
        if (this.activePowerUp && Date.now() >= this.powerUpEndTime) {
            this.activePowerUp = null;
            document.getElementById('powerupIndicator').style.display = 'none';
            
            // Reset power-up effects
            this.gameSpeed = CONFIG.GAME_SPEED;
        }
        
        // Update power-up timer visual
        if (this.activePowerUp) {
            const remaining = Math.max(0, this.powerUpEndTime - Date.now());
            const percentage = (remaining / CONFIG.POWERUP_DURATION) * 100;
            document.getElementById('powerupTimer').style.setProperty('--timer-width', `${percentage}%`);
        }
    }
    
    createExplosionParticles(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push(new Particle(x, y, '#ff6b6b', 1.5));
        }
    }
    
    createCoinParticles(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push(new Particle(x, y, '#ffd700', 1));
        }
    }
    
    createPowerUpParticles(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push(new Particle(x, y, '#4ecdc4', 2));
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background with current theme (if background exists)
        if (this.background) {
            this.background.render(this.ctx, this.gameSpeed, this.currentTheme, this.isTransitioning, this.transitionProgress);
        } else {
            // Fallback background
            const themeConfig = THEME_CONFIG[this.currentTheme];
            this.ctx.fillStyle = themeConfig.sky;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        // Draw game objects
        this.coins.forEach(coin => coin.render(this.ctx));
        this.powerups.forEach(powerup => powerup.render(this.ctx));
        this.obstacles.forEach(obstacle => obstacle.render(this.ctx));
        this.player.render(this.ctx);
        this.particles.forEach(particle => particle.render(this.ctx));
        
        // Draw ground with theme color
        const themeConfig = THEME_CONFIG[this.currentTheme];
        this.ctx.fillStyle = themeConfig.ground;
        this.ctx.fillRect(0, this.canvas.height - CONFIG.GROUND_HEIGHT, this.canvas.width, CONFIG.GROUND_HEIGHT);
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
    }
    
    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.accumulator += deltaTime;
        
        while (this.accumulator >= this.fixedTimeStep) {
            this.update(this.fixedTimeStep);
            this.accumulator -= this.fixedTimeStep;
        }
        
        this.render();
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// Player class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.velocityY = 0;
        this.onGround = true;
        this.animationFrame = 0;
        this.animationSpeed = 0.1;
        this.isJumping = false;
        this.canDoubleJump = false;
        this.hasDoubleJumped = false;
        
        // Color for simple representation
        this.color = '#ff6b6b';
    }
    
    jump() {
        if (this.onGround) {
            this.velocityY = CONFIG.JUMP_FORCE;
            this.onGround = false;
            this.isJumping = true;
            this.canDoubleJump = true;
            this.hasDoubleJumped = false;
        } else if (this.canDoubleJump && !this.hasDoubleJumped && this.velocityY > 0) {
            // Double jump - only when falling
            this.velocityY = CONFIG.JUMP_FORCE * 0.8; // Slightly weaker
            this.hasDoubleJumped = true;
        }
    }
    
    update(deltaTime) {
        // Apply gravity
        this.velocityY += CONFIG.GRAVITY;
        this.y += this.velocityY;
        
        // Check ground collision
        const groundY = window.game.canvas.height - CONFIG.GROUND_HEIGHT - this.height;
        if (this.y >= groundY) {
            this.y = groundY;
            this.velocityY = 0;
            this.onGround = true;
            this.isJumping = false;
            this.canDoubleJump = false;
            this.hasDoubleJumped = false;
        }
        
        // Animation
        this.animationFrame += this.animationSpeed * deltaTime * 0.1;
        if (this.animationFrame >= 4) {
            this.animationFrame = 0;
        }
    }
    
    render(ctx) {
        ctx.save();
        
        // Draw player as a simple character
        ctx.fillStyle = this.color;
        
        if (this.isJumping) {
            // Jumping pose
            ctx.fillRect(this.x + 10, this.y + 5, 20, 30); // Body
            ctx.fillRect(this.x + 5, this.y + 15, 10, 20); // Left leg
            ctx.fillRect(this.x + 25, this.y + 15, 10, 20); // Right leg
        } else {
            // Running animation
            const legOffset = Math.sin(this.animationFrame * 2) * 3;
            ctx.fillRect(this.x + 10, this.y + 5, 20, 30); // Body
            ctx.fillRect(this.x + 5, this.y + 15 + legOffset, 10, 20); // Left leg
            ctx.fillRect(this.x + 25, this.y + 15 - legOffset, 10, 20); // Right leg
        }
        
        // Head
        ctx.fillStyle = '#ffcccb';
        ctx.fillRect(this.x + 12, this.y, 16, 20);
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + 15, this.y + 8, 3, 3);
        ctx.fillRect(this.x + 22, this.y + 8, 3, 3);
        
        ctx.restore();
    }
    
    reset() {
        this.y = window.game.canvas.height - CONFIG.GROUND_HEIGHT - this.height;
        this.velocityY = 0;
        this.onGround = true;
        this.isJumping = false;
        this.canDoubleJump = false;
        this.hasDoubleJumped = false;
        this.animationFrame = 0;
    }
}

// Background class
class Background {
    constructor() {
        this.clouds = [];
        this.mountains = [];
        this.buildings = [];
        this.stars = [];
        this.cloudSpeed = 0.5;
        
        // Generate initial elements
        this.generateElements();
    }
    
    generateElements() {
        const canvas = window.game.canvas;
        
        // Clouds
        this.clouds = [];
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * canvas.width,
                y: 50 + Math.random() * 100,
                size: 20 + Math.random() * 30
            });
        }
        
        // Mountains (desert)
        this.mountains = [];
        for (let i = 0; i < 3; i++) {
            this.mountains.push({
                x: i * (canvas.width / 3),
                height: 80 + Math.random() * 60
            });
        }
        
        // Buildings (city)
        this.buildings = [];
        for (let i = 0; i < 4; i++) {
            this.buildings.push({
                x: i * (canvas.width / 4),
                height: 100 + Math.random() * 150,
                width: 60 + Math.random() * 40,
                windows: Math.floor(Math.random() * 8) + 4
            });
        }
        
        // Stars (space)
        this.stars = [];
        for (let i = 0; i < 50; i++) {
            this.stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * (canvas.height - CONFIG.GROUND_HEIGHT),
                size: Math.random() * 2 + 1,
                twinkle: Math.random() * Math.PI * 2
            });
        }
    }
    
    update(gameSpeed) {
        const canvas = window.game.canvas;
        
        // Update clouds
        this.clouds.forEach(cloud => {
            cloud.x -= this.cloudSpeed * gameSpeed * 0.3;
            if (cloud.x < -cloud.size) {
                cloud.x = canvas.width + cloud.size;
                cloud.y = 50 + Math.random() * 100;
            }
        });
        
        // Update mountains
        this.mountains.forEach(mountain => {
            mountain.x -= gameSpeed * 0.1;
            if (mountain.x < -canvas.width / 3) {
                mountain.x = canvas.width;
                mountain.height = 80 + Math.random() * 60;
            }
        });
        
        // Update buildings
        this.buildings.forEach(building => {
            building.x -= gameSpeed * 0.2;
            if (building.x < -building.width) {
                building.x = canvas.width;
                building.height = 100 + Math.random() * 150;
                building.windows = Math.floor(Math.random() * 8) + 4;
            }
        });
        
        // Update stars (twinkle effect)
        this.stars.forEach(star => {
            star.twinkle += 0.1;
        });
    }
    
    render(ctx, gameSpeed, currentTheme, isTransitioning = false, transitionProgress = 0) {
        const themeConfig = THEME_CONFIG[currentTheme];
        const canvas = window.game.canvas;
        
        // Create theme-specific gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        
        if (currentTheme === ThemeType.DESERT) {
            gradient.addColorStop(0, themeConfig.sky);
            gradient.addColorStop(0.7, '#98FB98');
            gradient.addColorStop(1, '#90EE90');
        } else if (currentTheme === ThemeType.CITY) {
            gradient.addColorStop(0, themeConfig.sky);
            gradient.addColorStop(0.5, '#708090');
            gradient.addColorStop(1, '#696969');
        } else if (currentTheme === ThemeType.SPACE) {
            gradient.addColorStop(0, '#000011');
            gradient.addColorStop(0.5, '#000033');
            gradient.addColorStop(1, '#000055');
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw theme-specific elements
        if (currentTheme === ThemeType.DESERT) {
            this.renderDesert(ctx);
        } else if (currentTheme === ThemeType.CITY) {
            this.renderCity(ctx);
        } else if (currentTheme === ThemeType.SPACE) {
            this.renderSpace(ctx);
        }
        
        // Update elements
        this.update(gameSpeed);
    }
    
    renderDesert(ctx) {
        const canvas = window.game.canvas;
        
        // Draw mountains
        this.mountains.forEach(mountain => {
            ctx.fillStyle = '#8FBC8F';
            ctx.beginPath();
            ctx.moveTo(mountain.x, canvas.height - CONFIG.GROUND_HEIGHT);
            ctx.lineTo(mountain.x + canvas.width / 3, canvas.height - CONFIG.GROUND_HEIGHT - mountain.height);
            ctx.lineTo(mountain.x + canvas.width / 3 * 2, canvas.height - CONFIG.GROUND_HEIGHT);
            ctx.closePath();
            ctx.fill();
        });
        
        // Draw clouds
        this.clouds.forEach(cloud => {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.5, cloud.y, cloud.size * 0.8, 0, Math.PI * 2);
            ctx.arc(cloud.x - cloud.size * 0.5, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    renderCity(ctx) {
        const canvas = window.game.canvas;
        
        // Draw buildings
        this.buildings.forEach(building => {
            ctx.fillStyle = '#2F4F4F';
            ctx.fillRect(building.x, canvas.height - CONFIG.GROUND_HEIGHT - building.height, building.width, building.height);
            
            // Draw windows
            ctx.fillStyle = '#FFD700';
            const windowSize = 8;
            const windowSpacing = 12;
            for (let i = 0; i < building.windows; i++) {
                const windowX = building.x + (i % 3) * windowSpacing + 10;
                const windowY = canvas.height - CONFIG.GROUND_HEIGHT - building.height + (Math.floor(i / 3)) * windowSpacing + 10;
                if (windowY < canvas.height - CONFIG.GROUND_HEIGHT - 20) {
                    ctx.fillRect(windowX, windowY, windowSize, windowSize);
                }
            }
        });
        
        // Draw clouds (darker for city)
        this.clouds.forEach(cloud => {
            ctx.fillStyle = 'rgba(169, 169, 169, 0.6)';
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.5, cloud.y, cloud.size * 0.8, 0, Math.PI * 2);
            ctx.arc(cloud.x - cloud.size * 0.5, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    renderSpace(ctx) {
        // Draw stars
        this.stars.forEach(star => {
            const alpha = 0.5 + Math.sin(star.twinkle) * 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Draw some planets
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(600, 80, 25, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#4169E1';
        ctx.beginPath();
        ctx.arc(700, 120, 15, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Obstacle class
class Obstacle {
    constructor(type, x) {
        this.type = type;
        this.x = x;
        
        // Set dimensions and colors based on type
        if (type === 'cactus') {
            this.width = 30;
            this.height = 60;
            this.color = '#228B22';
        } else if (type === 'bird') {
            this.width = 40;
            this.height = 30;
            this.color = '#8B4513';
        } else if (type === 'car') {
            this.width = 50;
            this.height = 30;
            this.color = '#FF4500';
        } else if (type === 'building') {
            this.width = 40;
            this.height = 80;
            this.color = '#696969';
        } else if (type === 'asteroid') {
            this.width = 35;
            this.height = 35;
            this.color = '#8B4513';
        } else if (type === 'alien') {
            this.width = 30;
            this.height = 40;
            this.color = '#00FF00';
        }
        
        this.y = window.game.canvas.height - CONFIG.GROUND_HEIGHT - this.height;
    }
    
    update(deltaTime) {
        this.x -= window.game.gameSpeed;
    }
    
    render(ctx) {
        ctx.fillStyle = this.color;
        
        if (this.type === 'cactus') {
            // Draw cactus
            ctx.fillRect(this.x + 5, this.y, 20, this.height);
            ctx.fillRect(this.x, this.y + 10, 10, 30);
            ctx.fillRect(this.x + 25, this.y + 15, 10, 25);
        } else if (this.type === 'bird') {
            // Draw bird
            ctx.fillRect(this.x, this.y + 10, this.width, 20);
            // Wings
            ctx.fillRect(this.x - 5, this.y + 5, 15, 10);
            ctx.fillRect(this.x + 30, this.y + 5, 15, 10);
        } else if (this.type === 'car') {
            // Draw car
            ctx.fillRect(this.x, this.y + 10, this.width, 20);
            // Wheels
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x + 5, this.y + 25, 8, 8);
            ctx.fillRect(this.x + 37, this.y + 25, 8, 8);
            // Windshield
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(this.x + 10, this.y + 5, 30, 15);
        } else if (this.type === 'building') {
            // Draw building
            ctx.fillRect(this.x, this.y, this.width, this.height);
            // Windows
            ctx.fillStyle = '#FFD700';
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 4; j++) {
                    ctx.fillRect(this.x + 5 + i * 10, this.y + 5 + j * 15, 8, 10);
                }
            }
        } else if (this.type === 'asteroid') {
            // Draw asteroid (irregular shape)
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
            ctx.fill();
            // Add some craters
            ctx.fillStyle = '#654321';
            ctx.beginPath();
            ctx.arc(this.x + this.width/2 - 5, this.y + this.height/2 - 5, 3, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'alien') {
            // Draw alien
            ctx.fillRect(this.x + 5, this.y + 20, 20, 20); // Body
            // Head
            ctx.fillStyle = '#90EE90';
            ctx.fillRect(this.x + 8, this.y + 5, 14, 20);
            // Eyes
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(this.x + 12, this.y + 10, 3, 3);
            ctx.fillRect(this.x + 17, this.y + 10, 3, 3);
            // Antenna
            ctx.fillStyle = '#00FF00';
            ctx.fillRect(this.x + 15, this.y, 2, 10);
        }
    }
}

// Coin class
class Coin {
    constructor(x, y, color = '#ffd700') {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.rotation = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.color = color;
    }
    
    update(deltaTime) {
        this.x -= window.game.gameSpeed;
        this.rotation += deltaTime * 0.01;
        this.bobOffset += deltaTime * 0.003;
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);
        
        // Bobbing motion
        ctx.translate(0, Math.sin(this.bobOffset) * 3);
        
        // Draw coin
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner circle (lighter shade)
        const lighterColor = this.color === '#ffd700' ? '#ffed4e' : 
                           this.color === '#00ffff' ? '#87ceeb' : '#ffed4e';
        ctx.fillStyle = lighterColor;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Power-up class
class PowerUp {
    constructor(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 25;
        this.rotation = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.pulseScale = 1;
        this.pulseDirection = 1;
    }
    
    update(deltaTime) {
        this.x -= window.game.gameSpeed;
        this.rotation += deltaTime * 0.008;
        this.bobOffset += deltaTime * 0.004;
        
        // Pulsing effect
        this.pulseScale += this.pulseDirection * deltaTime * 0.003;
        if (this.pulseScale > 1.2 || this.pulseScale < 0.8) {
            this.pulseDirection *= -1;
        }
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);
        ctx.scale(this.pulseScale, this.pulseScale);
        
        // Bobbing motion
        ctx.translate(0, Math.sin(this.bobOffset) * 5);
        
        // Draw power-up based on type
        const colors = {
            [PowerUpType.SPEED_BOOST]: '#4ecdc4',
            [PowerUpType.INVINCIBILITY]: '#ff6b6b',
            [PowerUpType.DOUBLE_SCORE]: '#a8e6cf'
        };
        
        ctx.fillStyle = colors[this.type];
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Add symbol based on type
        ctx.fillStyle = '#fff';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const symbols = {
            [PowerUpType.SPEED_BOOST]: '⚡',
            [PowerUpType.INVINCIBILITY]: '🛡',
            [PowerUpType.DOUBLE_SCORE]: '💰'
        };
        
        ctx.fillText(symbols[this.type], 0, 0);
        
        ctx.restore();
    }
}

// Particle class
class Particle {
    constructor(x, y, color, speed = 1) {
        this.x = x;
        this.y = y;
        this.velocityX = (Math.random() - 0.5) * speed * 10;
        this.velocityY = (Math.random() - 0.5) * speed * 10;
        this.color = color;
        this.life = 1;
        this.decay = 0.02;
        this.size = 3 + Math.random() * 3;
    }
    
    update(deltaTime) {
        this.x += this.velocityX * deltaTime * 0.1;
        this.y += this.velocityY * deltaTime * 0.1;
        this.velocityY += 0.1; // Gravity
        this.life -= this.decay * deltaTime * 0.1;
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    console.log('Page loaded, initializing game...');
    alert('JavaScript is loading!'); // Test if script is running
    try {
        window.game = new Game();
        console.log('Game initialized successfully');
        alert('Game initialized!'); // Test if game initializes
    } catch (error) {
        console.error('Error initializing game:', error);
        alert('Error: ' + error.message); // Show error to user
    }
});
