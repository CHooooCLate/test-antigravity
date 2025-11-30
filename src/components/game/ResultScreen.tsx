"use client";

import { useGame } from "@/lib/game/context";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { checkWinCondition } from "@/lib/game/logic";
import { motion } from "framer-motion";
import { Trophy, RotateCcw } from "lucide-react";

export function ResultScreen() {
    const { gameState, resetGame } = useGame();

    if (!gameState) return null;

    const result = checkWinCondition(gameState);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-8 pb-20">
            <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center space-y-4"
            >
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-500/20 text-yellow-500 mb-4">
                    <Trophy className="w-10 h-10" />
                </div>
                <h1 className="text-4xl font-bold text-white">{result.winners} WIN!</h1>
                <p className="text-xl text-slate-300 max-w-md mx-auto">{result.message}</p>
            </motion.div>

            <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {gameState.players.map((player) => {
                    // Find who voted for this player
                    const voters = Object.entries(gameState.votes)
                        .filter(([_, targetId]) => targetId === player.id)
                        .map(([voterId]) => gameState.players.find(p => p.id === voterId)?.name);

                    return (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center bg-slate-800/50 rounded-xl p-4 border border-slate-700"
                        >
                            <div className="mb-2 text-center">
                                <div className="font-bold text-lg">{player.name}</div>
                                <div className="text-xs text-slate-400">
                                    was {player.initialRole}
                                </div>
                            </div>

                            <Card role={player.currentRole} isRevealed={true} className="w-24 h-36 mb-2" />

                            <div className="text-center mt-2">
                                <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Votes ({voters.length})</div>
                                <div className="flex flex-wrap justify-center gap-1">
                                    {voters.map((voter, i) => (
                                        <span key={i} className="text-[10px] bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded">
                                            {voter}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-6 bg-slate-900/80 backdrop-blur-sm border-t border-slate-800 flex justify-center">
                <Button onClick={resetGame} size="lg" className="w-full max-w-md">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Play Again
                </Button>
            </div>
        </div>
    );
}
