import { TILE_SIZE, GHOST_SPEED } from './Constants';

export default class Ghost {
    constructor(map, x, y, color) {
        this.map = map;
        this.x = x * TILE_SIZE;
        this.y = y * TILE_SIZE;
        this.startPos = { x: this.x, y: this.y };
        this.color = color;
        this.size = TILE_SIZE;

        this.dir = { x: 0, y: 0 };
        this.speed = GHOST_SPEED; // Slower than Pacman usually, or same? 
        this.moving = true; // Start moving immediately?

        // Random initial direction
        const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
        this.dir = dirs[Math.floor(Math.random() * dirs.length)];

        this.frightened = false;
        this.frightenedTimer = 0;
    }

    setFrightened(isFrightened) {
        this.frightened = isFrightened;
        this.frightenedTimer = 10000; // 10 seconds
        // Reverse direction immediately when frightened
        if (isFrightened) {
            this.dir = { x: -this.dir.x, y: -this.dir.y };
        }
    }

    reset() {
        this.x = this.startPos.x;
        this.y = this.startPos.y;
        this.frightened = false;
        this.moving = true; // Maybe pause briefly?
    }

    update(dt) {
        // Decrease frightened timer
        if (this.frightened) {
            this.frightenedTimer -= dt;
            if (this.frightenedTimer <= 0) {
                this.frightened = false;
            }
        }

        // Slower when frightened
        const currentSpeed = this.frightened ? this.speed * 0.5 : this.speed;

        // Simple random AI for now:
        // Move in current direction until hit wall, then pick new random valid direction.

        let nextX = this.x + this.dir.x * currentSpeed;
        let nextY = this.y + this.dir.y * currentSpeed;

        if (this.map.isColliding(nextX, nextY, this.size)) {
            // Pick new direction
            const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
            // Filter out reverse direction to prevent jitter?
            // And filter out wall directions
            const validDirs = dirs.filter(d => {
                return !this.map.isColliding(this.x + d.x * 5, this.y + d.y * 5, this.size);
            });

            if (validDirs.length > 0) {
                this.dir = validDirs[Math.floor(Math.random() * validDirs.length)];
            } else {
                // Stuck? Reverse
                this.dir = { x: -this.dir.x, y: -this.dir.y };
            }
        } else {
            // At intersection, maybe turn?
            // For now just keep going until wall.
            this.x = nextX;
            this.y = nextY;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.frightened ? 'blue' : this.color;
        ctx.beginPath();
        // Draw Ghost Shape (circle top, square bottom)
        const x = this.x + TILE_SIZE / 2;
        const y = this.y + TILE_SIZE / 2;
        const r = TILE_SIZE / 2;

        ctx.arc(x, y - 2, r, Math.PI, 0);
        ctx.lineTo(x + r, y + r);
        ctx.lineTo(x - r, y + r);
        ctx.fill();

        // Eyes
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(x - 4, y - 4, 3, 0, Math.PI * 2);
        ctx.arc(x + 4, y - 4, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}
