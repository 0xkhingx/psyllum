"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

export type GamePhase = "p1" | "p2" | "p3" | "p4" | "ending";

export type GameMessage = {
  role: "user" | "assistant";
  content: string;
};

export type GameState = {
  phase: GamePhase;
  p1History: GameMessage[];
  p2History: GameMessage[];
  p3History: GameMessage[];
  turnCount: number;
  currentSin: string;
  obstacles: { label: string }[];
  currentObstacleIdx: number;
  deflections: { round: number; said: string; attack: string }[];
  battleRound: number;
  truthCount: number;
  sinPower: number;
  playerClarity: number;
  p3Avoidances: { round: number; said: string }[];
  p4Lies: { round: number; said: string }[];
  p4Round: number;
  phasePrompt: string;
  phaseSpeech: string;
  phase2Judgment?: "DEFLECT" | "CONFRONT" | "TRUTH";
  phase3Judgment?: "AVOIDING" | "PARTIAL" | "RESOLVED";
  phase4Judgment?: "LIE" | "PARTIAL" | "BROKEN";
  phase2Bars: { sinPower: number; playerClarity: number };
};

type GameContextValue = {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
};

const initialState: GameState = {
  phase: "p1",
  p1History: [],
  p2History: [],
  p3History: [],
  turnCount: 0,
  currentSin: "",
  obstacles: [],
  currentObstacleIdx: 0,
  deflections: [],
  battleRound: 0,
  truthCount: 0,
  sinPower: 70,
  playerClarity: 0,
  p3Avoidances: [],
  p4Lies: [],
  p4Round: 0,
  phasePrompt: "",
  phaseSpeech: "",
  phase2Bars: { sinPower: 70, playerClarity: 0 }
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);
  const value = useMemo(() => ({ state, setState }), [state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameState() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGameState must be used within GameProvider");
  }
  return ctx;
}

export function createInitialState() {
  return { ...initialState };
}
