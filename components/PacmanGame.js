'use client';

import { useEffect, useRef, useState } from 'react';
import GameEngine from '@/src/game/GameEngine';

export default function PacmanGame() {
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState('START'); // START, PLAYING, GAME_OVER, WIN

    useEffect(() => {
        if (!canvasRef.current) return;

        const game = new GameEngine(canvasRef.current, {
            onScoreUpdate: (newScore) => setScore(newScore),
            onStateChange: (newState) => setGameState(newState),
        });

        game.start();

        return () => {
            game.stop();
        };
    }, []);

    return (
        <div className="game-container">
            <div className="ui-overlay">
                <span>SCORE: {score}</span>
                {gameState === 'GAME_OVER' && <span style={{ color: 'red' }}>GAME OVER</span>}
                {gameState === 'WIN' && <span style={{ color: 'green' }}>VICTORY!</span>}
            </div>
            <canvas ref={canvasRef} width={448} height={496} />
            {gameState === 'START' && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(0,0,0,0.8)', padding: '20px', border: '2px solid gold', cursor: 'pointer' }} onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))}>
                    Click or Press ENTER to Start
                </div>
            )}
        </div>
    );
}
