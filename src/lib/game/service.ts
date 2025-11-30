import { db, auth } from "@/lib/firebase";
import {
    collection,
    doc,
    setDoc,
    getDoc,
    onSnapshot,
    updateDoc,
    arrayUnion,
    Timestamp,
    serverTimestamp
} from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { GameState, Player, Role } from "./types";
import { initializeGame } from "./logic";

export interface Room {
    id: string;
    hostId: string;
    players: Player[];
    gameState: GameState | null;
    createdAt: any;
    updatedAt: any;
}

// Generate a random 6-character room code
function generateRoomCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function signIn() {
    if (!auth.currentUser) {
        await signInAnonymously(auth);
    }
    return auth.currentUser;
}

export async function createRoom(playerName: string): Promise<string> {
    const user = await signIn();
    if (!user) throw new Error("Failed to sign in");

    const roomId = generateRoomCode();
    const player: Player = {
        id: user.uid,
        name: playerName,
        initialRole: "VILLAGER", // Placeholder, will be set on game start
        currentRole: "VILLAGER",
        isComputer: false,
    };

    const roomRef = doc(db, "rooms", roomId);

    // Check if room exists (unlikely with 6 chars but possible)
    const roomSnap = await getDoc(roomRef);
    if (roomSnap.exists()) {
        return createRoom(playerName); // Retry
    }

    const roomData: Room = {
        id: roomId,
        hostId: user.uid,
        players: [player],
        gameState: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    await setDoc(roomRef, roomData);
    return roomId;
}

export async function joinRoom(roomId: string, playerName: string): Promise<void> {
    const user = await signIn();
    if (!user) throw new Error("Failed to sign in");

    const roomRef = doc(db, "rooms", roomId);
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) {
        throw new Error("Room not found");
    }

    const roomData = roomSnap.data() as Room;

    // Check if player already in room
    if (roomData.players.some(p => p.id === user.uid)) {
        // Update name if needed, or just return
        return;
    }

    if (roomData.gameState) {
        throw new Error("Game already started");
    }

    if (roomData.players.length >= 10) {
        throw new Error("Room is full");
    }

    const player: Player = {
        id: user.uid,
        name: playerName,
        initialRole: "VILLAGER",
        currentRole: "VILLAGER",
        isComputer: false,
    };

    await updateDoc(roomRef, {
        players: arrayUnion(player),
        updatedAt: serverTimestamp(),
    });
}

export function subscribeToRoom(roomId: string, callback: (room: Room | null) => void) {
    const roomRef = doc(db, "rooms", roomId);
    return onSnapshot(roomRef, (doc) => {
        if (doc.exists()) {
            callback(doc.data() as Room);
        } else {
            callback(null);
        }
    });
}

export async function startGameInRoom(roomId: string, roles: Role[]) {
    const roomRef = doc(db, "rooms", roomId);
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) throw new Error("Room not found");

    const roomData = roomSnap.data() as Room;
    const playerNames = roomData.players.map(p => p.name);

    // Initialize game logic locally then save to Firestore
    // We need to map the initialized players back to the correct UIDs
    // initializeGame generates IDs like "player-0", we need to use real UIDs

    // Custom initialization to preserve UIDs
    const initialState = initializeGame(playerNames, roles);

    // Remap players to match Firestore UIDs
    // initializeGame returns players in same order as names
    const remappedPlayers = initialState.players.map((p, i) => ({
        ...p,
        id: roomData.players[i].id, // Use the actual user ID from the room
    }));

    const newGameState = {
        ...initialState,
        players: remappedPlayers,
    };

    await updateDoc(roomRef, {
        gameState: newGameState,
        updatedAt: serverTimestamp(),
    });
}

export async function updateRoomGameState(roomId: string, newState: GameState) {
    const roomRef = doc(db, "rooms", roomId);
    await updateDoc(roomRef, {
        gameState: newState,
        updatedAt: serverTimestamp(),
    });
}
