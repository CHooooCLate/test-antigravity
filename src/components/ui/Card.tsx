"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Role, ROLE_METADATA } from "@/lib/game/types";
import { useState } from "react";

interface CardProps {
    role: Role;
    isRevealed?: boolean;
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
}

export function Card({ role, isRevealed = false, onClick, className, disabled }: CardProps) {
    const [isFlipped, setIsFlipped] = useState(isRevealed);

    // Sync internal state with prop if needed, or just use prop directly for controlled component
    // For this game, usually the game state controls revelation.

    const metadata = ROLE_METADATA[role];

    return (
        <div
            className={cn(
                "relative w-32 h-48 perspective-1000 cursor-pointer transition-transform hover:scale-105",
                disabled && "opacity-50 cursor-not-allowed hover:scale-100",
                className
            )}
            onClick={!disabled ? onClick : undefined}
        >
            <motion.div
                className="w-full h-full relative preserve-3d"
                animate={{ rotateY: isRevealed ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
            >
                {/* Back of card */}
                <div
                    className="absolute w-full h-full backface-hidden rounded-xl shadow-xl border-2 border-slate-700 bg-slate-800 flex items-center justify-center"
                    style={{ backfaceVisibility: "hidden" }}
                >
                    <div className="w-full h-full bg-[url('/pattern.svg')] opacity-10 rounded-xl" />
                    <span className="absolute text-4xl">🐺</span>
                </div>

                {/* Front of card */}
                <div
                    className="absolute w-full h-full backface-hidden rounded-xl shadow-xl border-2 border-indigo-500 bg-slate-900 flex flex-col items-center justify-between p-4"
                    style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}
                >
                    <div className="text-xs font-bold text-indigo-400 tracking-widest uppercase">
                        {metadata.team}
                    </div>
                    <div className="text-center">
                        <div className="text-4xl mb-2">
                            {/* Placeholder for role image/icon */}
                            {role === "WEREWOLF" && "🐺"}
                            {role === "SEER" && "🔮"}
                            {role === "ROBBER" && "💰"}
                            {role === "VILLAGER" && "👨‍🌾"}
                            {role === "TANNER" && "🤡"}
                            {role === "INSOMNIAC" && "😴"}
                        </div>
                        <h3 className="font-bold text-lg text-white">{metadata.name}</h3>
                    </div>
                    <div className="w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50" />
                </div>
            </motion.div>
        </div>
    );
}
