import { TILE_SIZE, MAP_LAYOUT } from './Constants';

export default class GameMap {
    constructor(ctx) {
        this.ctx = ctx;
        // Deep copy of the map so we can modify it (e.g. eating pellets)
        this.tiles = MAP_LAYOUT.map(row => [...row]);
        this.wallColor = '#1919a6';
        this.pelletColor = '#ffb8ae';
        this.pelletSize = 3;
        this.powerPelletSize = 7;
    }

    draw() {
        for (let row = 0; row < this.tiles.length; row++) {
            for (let col = 0; col < this.tiles[row].length; col++) {
                const tile = this.tiles[row][col];
                const x = col * TILE_SIZE;
                const y = row * TILE_SIZE;

                if (tile === 1) {
                    this.ctx.fillStyle = this.wallColor;
                    this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                } else if (tile === 0) {
                    this.drawPellet(x, y, this.pelletSize);
                } else if (tile === 2) {
                    this.drawPellet(x, y, this.powerPelletSize);
                } else if (tile === 4) {
                    this.ctx.fillStyle = 'pink'; // Gate
                    this.ctx.fillRect(x, y + TILE_SIZE / 2 - 2, TILE_SIZE, 4);
                }
            }
        }
    }

    drawPellet(x, y, size) {
        this.ctx.fillStyle = this.pelletColor;
        this.ctx.beginPath();
        this.ctx.arc(
            x + TILE_SIZE / 2,
            y + TILE_SIZE / 2,
            size,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }

    // Returns true if the given position collides with a wall
    // x, y are in pixels
    isColliding(x, y, size) {
        // Simple bounding box check against tiles
        // We check the four corners of the entity
        const corners = [
            { c: Math.floor(x / TILE_SIZE), r: Math.floor(y / TILE_SIZE) },
            { c: Math.floor((x + size - 1) / TILE_SIZE), r: Math.floor(y / TILE_SIZE) },
            { c: Math.floor(x / TILE_SIZE), r: Math.floor((y + size - 1) / TILE_SIZE) },
            { c: Math.floor((x + size - 1) / TILE_SIZE), r: Math.floor((y + size - 1) / TILE_SIZE) }
        ];

        for (const corner of corners) {
            // Check bounds
            if (corner.r < 0 || corner.r >= this.tiles.length || corner.c < 0 || corner.c >= this.tiles[0].length) {
                return true; // Colliding with world edge
            }
            if (this.tiles[corner.r][corner.c] === 1) {
                return true;
            }
        }
        return false;
    }

    // Check if tile at center of entity is a pellet
    eatPellet(x, y) {
        const c = Math.floor((x + TILE_SIZE / 2) / TILE_SIZE);
        const r = Math.floor((y + TILE_SIZE / 2) / TILE_SIZE);

        if (r >= 0 && r < this.tiles.length && c >= 0 && c < this.tiles[0].length) {
            const tile = this.tiles[r][c];
            if (tile === 0) {
                this.tiles[r][c] = 3; // Empty
                return 10;
            } else if (tile === 2) {
                this.tiles[r][c] = 3;
                return 50; // Power pellet
            }
        }
        return 0;
    }
}
