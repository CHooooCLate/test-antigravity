"use client";

import { GameProvider, useGame } from "@/lib/game/context";
import { SetupScreen } from "@/components/game/SetupScreen";
import { NightPhase } from "@/components/game/NightPhase";
import { DayPhase } from "@/components/game/DayPhase";
import { VotingScreen } from "@/components/game/VotingScreen";
import { ResultScreen } from "@/components/game/ResultScreen";
import { AnimatePresence, motion } from "framer-motion";

import { LobbyScreen } from "@/components/game/LobbyScreen";
import { useEffect } from "react";

function GameManager() {
  const { gameState, roomId, isHost, updatePhase } = useGame();

  // Auto-transition from Voting to Results when everyone has voted
  useEffect(() => {
    if (isHost && gameState?.currentPhase === "VOTING") {
      const votesCount = Object.keys(gameState.votes).length;
      const totalPlayers = gameState.players.length;
      if (votesCount === totalPlayers) {
        updatePhase("RESULTS");
      }
    }
  }, [gameState, isHost, updatePhase]);

  if (!roomId) {
    return <SetupScreen />;
  }

  if (!gameState) {
    return <LobbyScreen />;
  }

  return (
    <AnimatePresence mode="wait">
      {gameState.currentPhase.startsWith("NIGHT") && (
        <motion.div
          key="night"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <NightPhase />
        </motion.div>
      )}

      {gameState.currentPhase === "DAY_DISCUSSION" && (
        <motion.div
          key="day"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <DayPhase />
        </motion.div>
      )}

      {gameState.currentPhase === "VOTING" && (
        <motion.div
          key="voting"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <VotingScreen />
        </motion.div>
      )}

      {gameState.currentPhase === "RESULTS" && (
        <motion.div
          key="results"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ResultScreen />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Home() {
  return (
    <GameProvider>
      <main className="min-h-screen bg-slate-950 text-slate-50 selection:bg-indigo-500/30">
        <GameManager />
      </main>
    </GameProvider>
  );
}
