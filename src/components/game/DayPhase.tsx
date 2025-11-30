"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/game/context";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";

export function DayPhase() {
    const { gameState, updatePhase } = useGame();
    const [secondsLeft, setSecondsLeft] = useState(gameState?.timerSeconds || 300);

    useEffect(() => {
        if (secondsLeft <= 0) {
            updatePhase("VOTING");
            return;
        }

        const timer = setInterval(() => {
            setSecondsLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [secondsLeft, updatePhase]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const handleSkipTimer = () => {
        updatePhase("VOTING");
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-12 bg-gradient-to-b from-slate-900 to-slate-950">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center space-y-4"
            >
                <h2 className="text-3xl font-bold text-yellow-100">Day Phase</h2>
                <p className="text-slate-400">Discuss and find the Werewolf!</p>
            </motion.div>

            <div className="relative flex items-center justify-center">
                {/* Circle Progress (Simplified) */}
                <div className="w-64 h-64 rounded-full border-4 border-slate-800 flex items-center justify-center bg-slate-900 shadow-2xl shadow-yellow-500/10">
                    <div className="text-center">
                        <Clock className="w-8 h-8 text-yellow-500 mx-auto mb-2 animate-pulse" />
                        <div className="text-6xl font-mono font-bold text-white tracking-tighter">
                            {formatTime(secondsLeft)}
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-xs">
                <Button
                    onClick={handleSkipTimer}
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                    size="lg"
                >
                    End Discussion & Vote
                </Button>
            </div>
        </div>
    );
}
