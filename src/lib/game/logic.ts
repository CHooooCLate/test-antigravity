import { Role, Player, GameState, ROLE_METADATA } from "./types";

export function shuffleArray<T>(array: T[]): T[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

export function initializeGame(playerNames: string[], selectedRoles: Role[]): GameState {
    if (playerNames.length + 3 !== selectedRoles.length) {
        throw new Error("Invalid number of roles. Must be players + 3.");
    }

    const shuffledRoles = shuffleArray(selectedRoles);
    const players: Player[] = playerNames.map((name, index) => ({
        id: `player-${index}`,
        name,
        initialRole: shuffledRoles[index],
        currentRole: shuffledRoles[index],
        isComputer: false,
    }));

    const centerCards = shuffledRoles.slice(playerNames.length);

    return {
        players,
        centerCards,
        currentPhase: "NIGHT_INTRO",
        timerSeconds: 300, // 5 minutes default
        activePlayerIndex: 0,
        votes: {},
        log: [],
    };
}

export function performRobberAction(
    gameState: GameState,
    robberPlayerId: string,
    targetPlayerId: string
): GameState {
    const newPlayers = [...gameState.players];
    const robberIndex = newPlayers.findIndex((p) => p.id === robberPlayerId);
    const targetIndex = newPlayers.findIndex((p) => p.id === targetPlayerId);

    if (robberIndex === -1 || targetIndex === -1) return gameState;

    // Swap roles
    const tempRole = newPlayers[robberIndex].currentRole;
    newPlayers[robberIndex].currentRole = newPlayers[targetIndex].currentRole;
    newPlayers[targetIndex].currentRole = tempRole;

    return {
        ...gameState,
        players: newPlayers,
        log: [...gameState.log, `Robber swapped with ${newPlayers[targetIndex].name}`],
    };
}

// Simple win condition check (can be expanded)
export function checkWinCondition(gameState: GameState): {
    winners: "VILLAGER" | "WEREWOLF" | "TANNER";
    message: string;
} {
    // Count votes
    const voteCounts: Record<string, number> = {};
    Object.values(gameState.votes).forEach((targetId) => {
        voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    });

    // Find player(s) with max votes
    let maxVotes = 0;
    let executedPlayerIds: string[] = [];

    Object.entries(voteCounts).forEach(([playerId, count]) => {
        if (count > maxVotes) {
            maxVotes = count;
            executedPlayerIds = [playerId];
        } else if (count === maxVotes) {
            executedPlayerIds.push(playerId);
        }
    });

    // If no one received more than 1 vote (or everyone received 1), no one dies? 
    // Standard One Night rules: If everyone receives 1 vote, no one dies.
    // But usually there is a rule "at least 2 votes to die" or similar variants.
    // For simplicity here: Max votes dies. If tie, all max die.
    // Exception: If max votes is 1, does anyone die? Let's assume yes for now to keep it simple, 
    // or implement the "Peaceful Village" rule later if requested.

    const executedPlayers = gameState.players.filter(p => executedPlayerIds.includes(p.id));

    // Check Tanner win
    if (executedPlayers.some(p => p.currentRole === "TANNER")) {
        return { winners: "TANNER", message: "吊り人が処刑されました。吊り人の勝利です！" };
    }

    // Check Werewolf death
    const werewolfDied = executedPlayers.some(p => p.currentRole === "WEREWOLF");
    const werewolfExists = gameState.players.some(p => p.currentRole === "WEREWOLF");

    if (werewolfExists) {
        if (werewolfDied) {
            return { winners: "VILLAGER", message: "人狼が処刑されました。村人の勝利です！" };
        } else {
            return { winners: "WEREWOLF", message: "人狼は生き残りました。人狼の勝利です！" };
        }
    } else {
        // No werewolves in play (all in center)
        // If no one dies, villagers win. If someone dies, villagers lose (unless rules say otherwise).
        // Standard rule: If no werewolves, villagers win if NO ONE is executed.
        // But since we force voting, someone usually dies. 
        // Let's assume for this app: If no werewolves, villagers win if they vote for NO ONE (not implemented yet) 
        // OR if we implement a "No Vote" option.
        // For now: If no werewolf exists, and someone is executed, villagers lose? 
        // Actually, standard rule is: Villagers win if no one dies. 
        // If someone dies, they lose.

        if (executedPlayers.length > 0) {
            return { winners: "WEREWOLF", message: "人狼はいませんでしたが、村人が処刑されました。村人の敗北です。" };
        } else {
            return { winners: "VILLAGER", message: "平和な村でした。村人の勝利です！" };
        }
    }
}
