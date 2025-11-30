"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useGame } from "@/lib/game/context";
import { motion } from "framer-motion";
import { Users, LogIn } from "lucide-react";

export function SetupScreen() {
    const { createGame, joinGame } = useGame();
    const [playerName, setPlayerName] = useState("");
    const [roomCode, setRoomCode] = useState("");
    const [mode, setMode] = useState<"MENU" | "CREATE" | "JOIN">("MENU");
    const [isLoading, setIsLoading] = useState(false);

    const handleCreate = async () => {
        if (!playerName) return;
        setIsLoading(true);
        try {
            await createGame(playerName);
        } catch (e) {
            console.error(e);
            setIsLoading(false);
        }
    };

    const handleJoin = async () => {
        if (!playerName || !roomCode) return;
        setIsLoading(true);
        try {
            await joinGame(roomCode.toUpperCase(), playerName);
        } catch (e) {
            console.error(e);
            alert("Failed to join room. Check code or room might be full/started.");
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 space-y-8 max-w-md mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-2"
            >
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400">
                    One Night Werewolf
                </h1>
                <p className="text-slate-400">Online Multiplayer</p>
            </motion.div>

            {mode === "MENU" && (
                <div className="w-full space-y-4">
                    <Button className="w-full" size="lg" onClick={() => setMode("CREATE")}>
                        Create Room
                    </Button>
                    <Button className="w-full" variant="outline" size="lg" onClick={() => setMode("JOIN")}>
                        Join Room
                    </Button>
                </div>
            )}

            {mode === "CREATE" && (
                <div className="w-full space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm text-slate-400">Your Name</label>
                        <input
                            type="text"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter your name"
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button variant="ghost" onClick={() => setMode("MENU")}>Back</Button>
                        <Button className="flex-1" onClick={handleCreate} disabled={!playerName} isLoading={isLoading}>
                            Create & Enter Lobby
                        </Button>
                    </div>
                </div>
            )}

            {mode === "JOIN" && (
                <div className="w-full space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm text-slate-400">Your Name</label>
                            <input
                                type="text"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="Enter your name"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-slate-400">Room Code</label>
                            <input
                                type="text"
                                value={roomCode}
                                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono tracking-widest uppercase"
                                placeholder="ABC123"
                                maxLength={6}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="ghost" onClick={() => setMode("MENU")}>Back</Button>
                        <Button className="flex-1" onClick={handleJoin} disabled={!playerName || roomCode.length < 6} isLoading={isLoading}>
                            Join Room
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
