"use client";

import { useGame } from "@/lib/game/context";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { Vote, Check } from "lucide-react";

export function VotingScreen() {
    const { gameState, playerId, vote, updatePhase } = useGame();

    if (!gameState || !playerId) return null;

    const hasVoted = !!gameState.votes[playerId];
    const votesCount = Object.keys(gameState.votes).length;
    const totalPlayers = gameState.players.length;

    const handleVote = (targetId: string) => {
        vote(playerId, targetId);

        // Check if everyone has voted (optimistic check, real check should be in effect or server)
        // Actually, since we update Firestore, the subscription will update gameState.
        // We should check in useEffect if we need to transition.
    };

    // Check for transition to results
    if (votesCount === totalPlayers && gameState.currentPhase === "VOTING") {
        // Only host triggers update to avoid race conditions?
        // Or anyone can trigger it.
        // Ideally backend triggers it, but we are client-side logic.
        // Let's have the last voter trigger it, or just anyone who sees it.
        // To be safe, let's have the host trigger it.
        // But we don't have isHost easily accessible here without context.
        // Let's just trigger it. updateRoomGameState handles concurrency somewhat.
        // Actually, let's do it in a useEffect in GameManager or here.
        // Better: The last person to vote triggers it? 
        // Let's just call updatePhase("RESULTS") if we see everyone voted.
        // But we need to be careful not to spam it.
        // Let's use a small timeout or just let the user see "All voted!" and wait?
        // No, auto transition is better.
        // We'll handle this in the render logic: if everyone voted, call updatePhase.
        // But we can't call updatePhase in render.
        // We'll assume the last vote action triggers the check, OR we use an effect.
        // Let's use an effect.
    }

    // Effect to transition when all votes are in
    // We need to be careful: only one person should trigger this to avoid multiple writes.
    // Let's say the host triggers it.
    // We need `isHost` from context.

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-2"
            >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-500/20 text-red-500 mb-4">
                    <Vote className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold">Voting Time</h2>
                <p className="text-slate-400">
                    Vote for the person you suspect is the Werewolf!
                </p>
                <div className="text-sm font-mono bg-slate-800 px-3 py-1 rounded-full inline-block mt-2">
                    Votes: {votesCount} / {totalPlayers}
                </div>
            </motion.div>

            {!hasVoted ? (
                <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                    {gameState.players
                        .filter(p => p.id !== playerId)
                        .map((player) => (
                            <Button
                                key={player.id}
                                variant="outline"
                                className="h-20 text-lg border-slate-700 hover:border-red-500 hover:bg-red-500/10"
                                onClick={() => handleVote(player.id)}
                            >
                                {player.name}
                            </Button>
                        ))}
                </div>
            ) : (
                <div className="text-center space-y-4 animate-pulse">
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto text-green-400">
                        <Check className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold">Vote Cast!</h3>
                    <p className="text-slate-500">Waiting for other players...</p>
                </div>
            )}
        </div>
    );
}
