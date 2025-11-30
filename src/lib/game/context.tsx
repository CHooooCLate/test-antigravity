"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { GameState, Role, Player } from "./types";
import { initializeGame } from "./logic";
import { createRoom, joinRoom, subscribeToRoom, startGameInRoom, updateRoomGameState, signIn } from "./service";
import { auth } from "@/lib/firebase";

interface GameContextType {
    gameState: GameState | null;
    roomId: string | null;
    playerId: string | null;
    isHost: boolean;
    createGame: (playerName: string) => Promise<string>;
    joinGame: (roomId: string, playerName: string) => Promise<void>;
    startGame: (roles: Role[]) => Promise<void>;
    updatePhase: (phase: GameState["currentPhase"]) => void;
    performAction: (action: (state: GameState) => GameState) => void;
    vote: (voterId: string, targetId: string) => void;
    resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [roomId, setRoomId] = useState<string | null>(null);
    const [playerId, setPlayerId] = useState<string | null>(null);
    const [isHost, setIsHost] = useState(false);

    // Initialize auth
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                console.log("Auth state changed: ", user.uid);
                setPlayerId(user.uid);
            } else {
                console.log("Auth state changed: null");
                signIn().then(u => u && setPlayerId(u.uid));
            }
        });
        return () => unsubscribe();
    }, []);

    // Subscribe to room updates
    useEffect(() => {
        if (!roomId) return;

        const unsubscribe = subscribeToRoom(roomId, (room) => {
            if (room) {
                setGameState(room.gameState);
                if (playerId && room.hostId === playerId) {
                    setIsHost(true);
                }
            } else {
                // Room deleted or error
                setGameState(null);
                setRoomId(null);
            }
        });

        return () => unsubscribe();
    }, [roomId, playerId]);

    const createGame = async (playerName: string) => {
        const newRoomId = await createRoom(playerName);
        setRoomId(newRoomId);
        return newRoomId;
    };

    const joinGame = async (code: string, playerName: string) => {
        await joinRoom(code, playerName);
        setRoomId(code);
    };

    const startGame = async (roles: Role[]) => {
        if (!roomId) return; // Or handle local offline mode if we want to keep it
        await startGameInRoom(roomId, roles);
    };

    const updatePhase = (phase: GameState["currentPhase"]) => {
        if (!gameState || !roomId) return;
        const newState = { ...gameState, currentPhase: phase };
        updateRoomGameState(roomId, newState);
    };

    const performAction = (action: (state: GameState) => GameState) => {
        if (!gameState || !roomId) return;
        const newState = action(gameState);
        updateRoomGameState(roomId, newState);
    };

    const vote = (voterId: string, targetId: string) => {
        if (!gameState || !roomId) return;
        const newState = {
            ...gameState,
            votes: { ...gameState.votes, [voterId]: targetId },
        };
        updateRoomGameState(roomId, newState);
    };

    const resetGame = () => {
        // For online, maybe just reset state but keep room?
        // Or leave room.
        setGameState(null);
        setRoomId(null);
        setIsHost(false);
    };

    return (
        <GameContext.Provider
            value={{
                gameState,
                roomId,
                playerId,
                isHost,
                createGame,
                joinGame,
                startGame,
                updatePhase,
                performAction,
                vote,
                resetGame
            }}
        >
            {children}
        </GameContext.Provider>
    );
}

export function useGame() {
    const context = useContext(GameContext);
    if (context === undefined) {
        throw new Error("useGame must be used within a GameProvider");
    }
    return context;
}
