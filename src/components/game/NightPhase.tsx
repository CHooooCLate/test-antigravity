"use client";

import { useState, useEffect } from "react";
import { useGame } from "@/lib/game/context";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { motion } from "framer-motion";
import { Eye, Check, Clock } from "lucide-react";
import { Role } from "@/lib/game/types";

export function NightPhase() {
    const { gameState, playerId, updatePhase, performAction } = useGame();
    const [actionPerformed, setActionPerformed] = useState(false);
    const [viewedCards, setViewedCards] = useState<{ id: string; role: Role }[]>([]);

    // Reset local state when turn changes
    useEffect(() => {
        setActionPerformed(false);
        setViewedCards([]);
    }, [gameState?.activePlayerIndex]);

    if (!gameState || !playerId) return null;

    const currentPlayer = gameState.players[gameState.activePlayerIndex];
    const isMyTurn = currentPlayer.id === playerId;

    const handleEndTurn = () => {
        if (gameState.activePlayerIndex < gameState.players.length - 1) {
            performAction((state) => ({
                ...state,
                activePlayerIndex: state.activePlayerIndex + 1
            }));
        } else {
            updatePhase("DAY_DISCUSSION");
        }
    };

    // Role specific actions
    const handleWerewolfAction = () => {
        const otherWerewolves = gameState.players.filter(
            p => p.initialRole === "WEREWOLF" && p.id !== currentPlayer.id
        );

        if (otherWerewolves.length > 0) {
            setActionPerformed(true);
        } else {
            const centerCard = gameState.centerCards[0];
            setViewedCards([{ id: "center-0", role: centerCard }]);
            setActionPerformed(true);
        }
    };

    const handleSeerAction = (targetId: string, isCenter: boolean) => {
        if (isCenter) {
            setViewedCards([
                { id: "center-0", role: gameState.centerCards[0] },
                { id: "center-1", role: gameState.centerCards[1] }
            ]);
        } else {
            const target = gameState.players.find(p => p.id === targetId);
            if (target) {
                setViewedCards([{ id: target.id, role: target.currentRole }]);
            }
        }
        setActionPerformed(true);
    };

    const handleRobberAction = (targetId: string) => {
        performAction((state) => {
            const newPlayers = [...state.players];
            const robberIndex = newPlayers.findIndex(p => p.id === currentPlayer.id);
            const targetIndex = newPlayers.findIndex(p => p.id === targetId);

            if (robberIndex !== -1 && targetIndex !== -1) {
                const temp = newPlayers[robberIndex].currentRole;
                newPlayers[robberIndex].currentRole = newPlayers[targetIndex].currentRole;
                newPlayers[targetIndex].currentRole = temp;

                setViewedCards([{ id: currentPlayer.id, role: newPlayers[robberIndex].currentRole }]);
            }

            return { ...state, players: newPlayers };
        });
        setActionPerformed(true);
    };

    // Render "Waiting" Screen if not my turn
    if (!isMyTurn) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-8">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="space-y-4"
                >
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400 animate-pulse">
                        <Clock className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-bold">Waiting for others...</h2>
                    <p className="text-slate-400">Current turn: <span className="text-indigo-400 font-bold">{currentPlayer.name}</span></p>
                </motion.div>
            </div>
        );
    }

    // Render "Player Action" Screen (My Turn)
    return (
        <div className="flex flex-col items-center min-h-screen p-6 space-y-6">
            <div className="w-full flex justify-between items-center">
                <h2 className="text-xl font-bold">Your Turn</h2>
                <div className="text-sm text-slate-500">Night Phase</div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center w-full space-y-8">

                {/* Role Reveal */}
                <div className="text-center space-y-4">
                    <p className="text-slate-400">Your Role</p>
                    <div className="flex justify-center">
                        <Card role={currentPlayer.initialRole} isRevealed={true} />
                    </div>
                </div>

                {/* Action Area */}
                <div className="w-full max-w-md bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                    {!actionPerformed ? (
                        <div className="space-y-4">
                            <h3 className="font-bold text-center mb-4">Action</h3>

                            {currentPlayer.initialRole === "WEREWOLF" && (
                                <div className="text-center space-y-4">
                                    <p className="text-sm text-slate-300">
                                        Look for other Werewolves. If you are alone, you may look at a center card.
                                    </p>
                                    <Button onClick={handleWerewolfAction} className="w-full">
                                        <Eye className="w-4 h-4 mr-2" />
                                        Reveal Information
                                    </Button>
                                </div>
                            )}

                            {currentPlayer.initialRole === "SEER" && (
                                <div className="space-y-2">
                                    <p className="text-sm text-slate-300 text-center mb-4">
                                        Select a player to view their card, or view 2 center cards.
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {gameState.players.filter(p => p.id !== currentPlayer.id).map(p => (
                                            <Button key={p.id} variant="outline" size="sm" onClick={() => handleSeerAction(p.id, false)}>
                                                View {p.name}
                                            </Button>
                                        ))}
                                        <Button variant="secondary" size="sm" className="col-span-2" onClick={() => handleSeerAction("", true)}>
                                            View Center Cards
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {currentPlayer.initialRole === "ROBBER" && (
                                <div className="space-y-2">
                                    <p className="text-sm text-slate-300 text-center mb-4">
                                        Select a player to swap cards with.
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {gameState.players.filter(p => p.id !== currentPlayer.id).map(p => (
                                            <Button key={p.id} variant="outline" size="sm" onClick={() => handleRobberAction(p.id)}>
                                                Swap with {p.name}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {["VILLAGER", "TANNER", "INSOMNIAC"].includes(currentPlayer.initialRole) && (
                                <div className="text-center">
                                    <p className="text-sm text-slate-300 mb-4">You have no night action.</p>
                                    <Button onClick={() => setActionPerformed(true)} className="w-full">
                                        Continue
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center space-y-4">
                            <div className="flex items-center justify-center text-green-400 mb-2">
                                <Check className="w-8 h-8" />
                            </div>
                            <h3 className="font-bold">Action Completed</h3>

                            {/* Show results of action if any */}
                            {viewedCards.length > 0 && (
                                <div className="flex justify-center gap-4 my-4">
                                    {viewedCards.map((vc, i) => (
                                        <div key={i} className="text-center">
                                            <p className="text-xs mb-1 text-slate-400">
                                                {vc.id.startsWith("center") ? "Center Card" :
                                                    gameState.players.find(p => p.id === vc.id)?.name}
                                            </p>
                                            <Card role={vc.role} isRevealed={true} className="w-20 h-32" />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {currentPlayer.initialRole === "WEREWOLF" && viewedCards.length === 0 && (
                                <div className="text-sm text-slate-300">
                                    {gameState.players.some(p => p.initialRole === "WEREWOLF" && p.id !== currentPlayer.id) ? (
                                        <div className="space-y-2">
                                            <p>Other Werewolves:</p>
                                            <div className="flex flex-wrap gap-2 justify-center">
                                                {gameState.players
                                                    .filter(p => p.initialRole === "WEREWOLF" && p.id !== currentPlayer.id)
                                                    .map(p => (
                                                        <span key={p.id} className="bg-red-500/20 text-red-300 px-2 py-1 rounded">
                                                            {p.name}
                                                        </span>
                                                    ))
                                                }
                                            </div>
                                        </div>
                                    ) : (
                                        <p>You are the only Werewolf.</p>
                                    )}
                                </div>
                            )}

                            <Button onClick={handleEndTurn} className="w-full" variant="secondary">
                                End Turn
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
