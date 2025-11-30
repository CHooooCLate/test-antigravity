export type Role = "WEREWOLF" | "SEER" | "ROBBER" | "VILLAGER" | "TANNER" | "INSOMNIAC";

export type Team = "VILLAGER" | "WEREWOLF" | "TANNER";

export interface Player {
    id: string;
    name: string;
    initialRole: Role;
    currentRole: Role;
    isComputer: boolean;
}

export type GamePhase =
    | "SETUP"
    | "NIGHT_INTRO"
    | "NIGHT_WEREWOLF"
    | "NIGHT_SEER"
    | "NIGHT_ROBBER"
    | "NIGHT_INSOMNIAC"
    | "DAY_DISCUSSION"
    | "VOTING"
    | "RESULTS";

export interface GameState {
    players: Player[];
    centerCards: Role[];
    currentPhase: GamePhase;
    timerSeconds: number;
    activePlayerIndex: number;
    votes: Record<string, string>; // voterId -> targetId
    log: string[];
}

export const ROLE_METADATA: Record<Role, { name: string; description: string; team: Team; image: string }> = {
    WEREWOLF: {
        name: "人狼",
        description: "夜に他の人狼を確認します。一人の場合は中央のカードを1枚見ることができます。",
        team: "WEREWOLF",
        image: "/images/werewolf.png",
    },
    SEER: {
        name: "占い師",
        description: "誰か一人のカードを見るか、中央のカードを2枚見ることができます。",
        team: "VILLAGER",
        image: "/images/seer.png",
    },
    ROBBER: {
        name: "怪盗",
        description: "誰か一人のカードと自分のカードを交換できます。",
        team: "VILLAGER",
        image: "/images/robber.png",
    },
    VILLAGER: {
        name: "村人",
        description: "特別な能力はありません。",
        team: "VILLAGER",
        image: "/images/villager.png",
    },
    TANNER: {
        name: "吊り人",
        description: "処刑された時に勝利します。人狼と疑われるように行動しましょう。",
        team: "TANNER",
        image: "/images/tanner.png",
    },
    INSOMNIAC: {
        name: "不眠症",
        description: "夜の最後に自分のカードを確認します。",
        team: "VILLAGER",
        image: "/images/insomniac.png",
    },
};
