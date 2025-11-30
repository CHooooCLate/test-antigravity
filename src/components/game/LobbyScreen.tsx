"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/game/context";
import { Button } from "@/components/ui/Button";
import { subscribeToRoom } from "@/lib/game/service";
import { Role } from "@/lib/game/types";
import { motion } from "framer-motion";
import { Users, Copy, Check } from "lucide-react";

export function LobbyScreen() {
    const { roomId, playerId, isHost, startGame } = useGame();
    const [players, setPlayers] = useState<any[]>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!roomId) return;
        const unsubscribe = subscribeToRoom(roomId, (room) => {
            if (room) {
                setPlayers(room.players);
            }
        });
        return () => unsubscribe();
    }, [roomId]);

    const handleCopyCode = () => {
        if (roomId) {
            navigator.clipboard.writeText(roomId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleStartGame = () => {
        // Default roles for now, similar to previous setup
        // Ideally we let host select roles
        const requiredRoles = players.length + 3;
        const roles: Role[] = ["WEREWOLF", "WEREWOLF", "SEER", "ROBBER", "VILLAGER", "VILLAGER", "TANNER", "INSOMNIAC"];

        // Adjust roles to match count
        let selectedRoles = [...roles];
        if (selectedRoles.length < requiredRoles) {
            while (selectedRoles.length < requiredRoles) selectedRoles.push("VILLAGER");
        } else {
            selectedRoles = selectedRoles.slice(0, requiredRoles);
        }

        startGame(selectedRoles);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-8 max-w-md mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-2"
            >
                <h1 className="text-3xl font-bold">Lobby</h1>
                <div className="flex items-center justify-center gap-2 bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
                    <span className="text-slate-400 text-sm">Room Code:</span>
                    <span className="font-mono font-bold text-xl tracking-wider text-indigo-400">{roomId}</span>
                    <button onClick={handleCopyCode} className="ml-2 text-slate-500 hover:text-white transition-colors">
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                </div>
            </motion.div>

            <div className="w-full space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Players ({players.length})
                    </h2>
                </div>

                <div className="space-y-2">
                    {players.map((player) => (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center justify-between bg-slate-800/50 px-4 py-3 rounded-lg border border-slate-700"
                        >
                            <span className={player.id === playerId ? "text-indigo-300 font-bold" : "text-slate-300"}>
                                {player.name} {player.id === playerId && "(You)"}
                            </span>
                            {/* Host indicator could go here */}
                        </motion.div>
                    ))}
                </div>
            </div>

            {isHost ? (
                <div className="w-full pt-8">
                    <Button
                        size="lg"
                        className="w-full text-lg font-bold shadow-indigo-500/20"
                        onClick={handleStartGame}
                        disabled={players.length < 3}
                    >
                        Start Game
                    </Button>
                    {players.length < 3 && (
                        <p className="text-center text-xs text-red-400 mt-2">
                            Need at least 3 players to start.
                        </p>
                    )}
                </div>
            ) : (
                <div className="text-center text-slate-500 animate-pulse">
                    Waiting for host to start game...
                </div>
            )}
        </div>
    );
}
