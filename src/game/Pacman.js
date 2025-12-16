import { TILE_SIZE, PACMAN_SPEED } from './Constants';

export default class Pacman {
    constructor(map) {
        this.map = map;
        this.x = TILE_SIZE * 13.5; // Center
        this.y = TILE_SIZE * 23;
        this.size = TILE_SIZE;
        this.radius = TILE_SIZE / 2;

        this.dir = { x: 0, y: 0 };
        this.nextDir = { x: 0, y: 0 };
        this.speed = PACMAN_SPEED;

        this.mouthOpen = 0;
        this.mouthSpeed = 0.2;
        this.mouthClosing = false;
        this.rotation = 0;
    }

    setDirection(dir) {
        this.nextDir = dir;
    }

    update(dt) {
        // Try to change direction to nextDir if aligned with grid and no wall
        // Simplified movement: check if we can move in nextDir
        // For smooth movement in grid, we usually wait until we are centered in a tile to turn

        // Basic movement for now:
        // 1. Move
        // 2. Check wall collision
        // 3. Revert if collision

        // Implementing "Cornering" or strict grid movement is better.
        // Let's implement free movement with wall sliding/blocking for simplicity first, 
        // or strict center-turning if we want authentic feel.
        // Let's try strict center-turning for "authenticity".

        // Check if we are close to the center of a tile
        const centerTolerance = 2;
        const centerX = (Math.floor(this.x / TILE_SIZE) * TILE_SIZE) + TILE_SIZE / 2;
        const centerY = (Math.floor(this.y / TILE_SIZE) * TILE_SIZE) + TILE_SIZE / 2;

        // Current center position relative to Pacman center
        const myCenterX = this.x + TILE_SIZE / 2;
        const myCenterY = this.y + TILE_SIZE / 2;

        const dist = Math.abs(myCenterX - centerX) + Math.abs(myCenterY - centerY);

        // If we want to turn
        if (this.nextDir.x !== this.dir.x || this.nextDir.y !== this.dir.y) {
            let canTurn = !this.map.isColliding(this.x + this.nextDir.x * 2, this.y + this.nextDir.y * 2, this.size);
            if (canTurn) {
                // Snap to grid if turning 90 degrees (not reversing)
                // Or just let it happen?
                this.dir = this.nextDir;
            }
        }

        // Apply movement
        let nextX = this.x + this.dir.x * this.speed;
        let nextY = this.y + this.dir.y * this.speed;

        if (!this.map.isColliding(nextX, nextY, this.size)) {
            this.x = nextX;
            this.y = nextY;

            // Animation
            if (this.mouthClosing) {
                this.mouthOpen -= this.mouthSpeed;
                if (this.mouthOpen <= 0) this.mouthClosing = false;
            } else {
                this.mouthOpen += this.mouthSpeed;
                if (this.mouthOpen >= Math.PI / 4) this.mouthClosing = true;
            }

            // Rotation based on dir
            if (this.dir.x === 1) this.rotation = 0;
            if (this.dir.x === -1) this.rotation = Math.PI;
            if (this.dir.y === 1) this.rotation = Math.PI / 2;
            if (this.dir.y === -1) this.rotation = -Math.PI / 2;

        } else {
            // Stop if hit wall
            // this.dir = { x: 0, y: 0 }; 
            // Don't stop dir, just don't move. Ideally slide.
        }

        // Wrap around map
        if (this.x > this.map.tiles[0].length * TILE_SIZE) this.x = -TILE_SIZE;
        if (this.x < -TILE_SIZE) this.x = this.map.tiles[0].length * TILE_SIZE;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + TILE_SIZE / 2, this.y + TILE_SIZE / 2);
        ctx.rotate(this.rotation);
        ctx.translate(-(this.x + TILE_SIZE / 2), -(this.y + TILE_SIZE / 2));

        ctx.fillStyle = 'yellow';
        ctx.beginPath();
        // Draw Pacman with mouth
        ctx.arc(
            this.x + TILE_SIZE / 2,
            this.y + TILE_SIZE / 2,
            this.radius,
            this.mouthOpen,
            Math.PI * 2 - this.mouthOpen
        );
        ctx.lineTo(this.x + TILE_SIZE / 2, this.y + TILE_SIZE / 2);
        ctx.fill();
        ctx.restore();
    }
}
