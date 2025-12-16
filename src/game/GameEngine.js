import GameMap from './GameMap';
import Pacman from './Pacman';
import Ghost from './Ghost';

export default class GameEngine {
    constructor(canvas, callbacks) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.callbacks = callbacks;
        this.running = false;
        this.score = 0;
        this.state = 'START'; // START, PLAYING, GAME_OVER

        this.lastTime = 0;

        this.map = new GameMap(this.ctx);
        this.pacman = new Pacman(this.map);

        // Initialize Ghosts
        this.ghosts = [
            new Ghost(this.map, 9, 8, 'red'),
            new Ghost(this.map, 10, 8, 'pink'),
            new Ghost(this.map, 9, 9, 'cyan'),
            new Ghost(this.map, 10, 9, 'orange')
        ];

        // Listeners
        this.handleInput = this.handleInput.bind(this);
        window.addEventListener('keydown', this.handleInput);

        this.loop = this.loop.bind(this);
    }

    start() {
        if (!this.running) {
            this.running = true;
            this.lastTime = performance.now();
            requestAnimationFrame(this.loop);
        }
    }

    stop() {
        this.running = false;
        window.removeEventListener('keydown', this.handleInput);
    }

    handleInput(e) {
        if (this.state === 'START' && e.key === 'Enter') {
            this.state = 'PLAYING';
            this.callbacks.onStateChange('PLAYING');
        }

        // Restart on Game Over
        if ((this.state === 'GAME_OVER' || this.state === 'WIN') && e.key === 'Enter') {
            window.location.reload(); // Simple restart
        }

        if (this.state === 'PLAYING') {
            switch (e.key) {
                case 'ArrowUp': this.pacman.setDirection({ x: 0, y: -1 }); break;
                case 'ArrowDown': this.pacman.setDirection({ x: 0, y: 1 }); break;
                case 'ArrowLeft': this.pacman.setDirection({ x: -1, y: 0 }); break;
                case 'ArrowRight': this.pacman.setDirection({ x: 1, y: 0 }); break;
            }
        }
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;

        this.pacman.update(dt);

        for (const ghost of this.ghosts) {
            ghost.update(dt);

            // Collision with Pacman
            const dx = ghost.x - this.pacman.x;
            const dy = ghost.y - this.pacman.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.pacman.size * 0.8) {
                if (ghost.frightened) {
                    // Eat ghost
                    ghost.reset();
                    this.score += 200;
                    this.callbacks.onScoreUpdate(this.score);
                } else {
                    this.state = 'GAME_OVER';
                    this.callbacks.onStateChange('GAME_OVER');
                }
            }
        }

        // Eat pellets
        const points = this.map.eatPellet(this.pacman.x, this.pacman.y);
        if (points > 0) {
            this.score += points;
            this.callbacks.onScoreUpdate(this.score);

            // Power Pellet
            if (points === 50) {
                this.ghosts.forEach(g => g.setFrightened(true));
            }
        }
    }

    draw() {
        // Clear screen
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.map) {
            this.map.draw();
        }

        this.pacman.draw(this.ctx);

        for (const ghost of this.ghosts) {
            ghost.draw(this.ctx);
        }

        if (this.state === 'START') {
            this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = 'yellow';
            this.ctx.font = '30px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PRESS ENTER', this.canvas.width / 2, this.canvas.height / 2);
        }

        if (this.state === 'GAME_OVER') {
            this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = 'red';
            this.ctx.font = '40px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.font = '20px Arial';
            this.ctx.fillText('Press Enter to Restart', this.canvas.width / 2, this.canvas.height / 2 + 40);
        }
    }

    loop(timestamp) {
        if (!this.running) return;

        // Cap dt to avoid huge jumps
        let dt = timestamp - this.lastTime;
        if (dt > 100) dt = 16;

        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        requestAnimationFrame(this.loop);
    }
}
