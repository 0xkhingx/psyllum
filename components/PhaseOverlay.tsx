"use client";

import { useEffect, useState } from "react";
import { PHASE_1_SYSTEM, PHASE_2_SYSTEM, PHASE_3_SYSTEM, PHASE_4_SYSTEM } from "@/lib/game/prompts";
import { useGameState } from "@/lib/game/state";

type PhaseName = "phase1" | "phase2" | "phase3" | "phase4";

function parseTransition(text: string) {
  const parts = text.split("|");
  if (parts.length < 4) return null;
  const [, sinName, openingAttack, people] = parts;
  return {
    sinName: sinName.trim().toLowerCase(),
    openingAttack: openingAttack.trim(),
    people: people.split(";").map((item) => item.trim()).filter(Boolean)
  };
}

function extractJudgment(text: string, key: string) {
  const match = text.match(new RegExp(`${key}:\\s*([A-Z]+)`));
  return match?.[1] ?? "";
}

type Props = {
  setPhase: (phase: PhaseName) => void;
};

export default function PhaseOverlay({ setPhase }: Props) {
  const { state, setState } = useGameState();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setInput("");
  }, [state.phase]);

  const phaseLabel: Record<PhaseName, string> = {
    phase1: "P1",
    phase2: "P2",
    phase3: "P3",
    phase4: "P4"
  };

  const currentQuestion =
    state.phase === "p1"
      ? state.phasePrompt || "Who are you when nobody is watching?"
      : state.phase === "p2"
        ? state.phaseSpeech || "Name the sin."
        : state.phase === "p3"
          ? state.phaseSpeech || "What are you avoiding?"
          : state.phase === "p4"
            ? state.phaseSpeech || "Will you admit it?"
            : "The end.";

  const sendToAI = async (system: string, messages: { role: "user" | "assistant"; content: string }[]) => {
    const res = await fetch("/api/message", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ system, messages, max_tokens: 256 })
    });
    if (!res.ok) {
      throw new Error(`Request failed: ${res.status}`);
    }
    return res.json();
  };

  const getText = (data: any) =>
    data?.content
      ?.map((item: any) => (typeof item?.text === "string" ? item.text : ""))
      .join("")
      .trim() ?? "";

  const handleSubmit = async () => {
    const prompt = input.trim();
    if (!prompt || busy) return;
    setBusy(true);
    try {
      if (state.phase === "p1") {
        const messages = [...state.p1History, { role: "user" as const, content: prompt }];
        const data = await sendToAI(PHASE_1_SYSTEM, messages);
        const text = getText(data);
        const transition = parseTransition(text);

        if (transition) {
          setState((prev) => ({
            ...prev,
            phase: "p2",
            p1History: [...messages, { role: "assistant", content: text }],
            turnCount: prev.turnCount + 1,
            currentSin: transition.sinName,
            phasePrompt: transition.openingAttack,
            phaseSpeech: transition.openingAttack
          }));
        } else {
          setState((prev) => ({
            ...prev,
            p1History: [...messages, { role: "assistant", content: text }],
            turnCount: prev.turnCount + 1,
            phasePrompt: text
          }));
        }
      }

      if (state.phase === "p2") {
        const messages = [...state.p1History, ...state.p2History, { role: "user" as const, content: prompt }];
        const data = await sendToAI(PHASE_2_SYSTEM, messages);
        const text = getText(data);
        const judgment = extractJudgment(text, "JUDGMENT");
        const response = text.match(/RESPONSE:\s*([\s\S]*)/i)?.[1]?.trim() ?? "";
        const broken = text.match(/BROKEN:\s*([\s\S]*)/i)?.[1]?.trim() ?? "";
        const isTruth = judgment === "TRUTH";
        let shouldAdvanceToP3 = false;

        setState((prev) => {
          const nextPower = Math.max(0, prev.sinPower + (judgment === "TRUTH" ? -10 : judgment === "CONFRONT" ? -4 : 4));
          const nextClarity = Math.min(100, prev.playerClarity + (judgment === "TRUTH" ? 12 : judgment === "CONFRONT" ? 6 : 0));
          const nextTruthCount = prev.truthCount + (isTruth ? 1 : 0);
          shouldAdvanceToP3 =
            Boolean(broken) || nextClarity >= 95 || nextPower <= 5 || nextTruthCount >= 3;
          return {
            ...prev,
            battleRound: prev.battleRound + 1,
            p2History: [
              ...prev.p2History,
              { role: "user", content: prompt },
              { role: "assistant", content: text }
            ],
            deflections: [...prev.deflections, { round: prev.battleRound + 1, said: prompt, attack: response || broken }],
            sinPower: nextPower,
            playerClarity: nextClarity,
            truthCount: nextTruthCount,
            phase2Bars: { sinPower: nextPower, playerClarity: nextClarity },
            phase2Judgment: judgment as any,
            phaseSpeech: broken || response || text
          };
        });
        if (shouldAdvanceToP3) {
          setState((prev) => ({ ...prev, phase: "p3" }));
        }
      }

      if (state.phase === "p3") {
        const currentObstacle = state.obstacles[state.currentObstacleIdx]?.label ?? "";
        const messages = [...state.p1History, ...state.p3History, { role: "user" as const, content: `Obstacle: ${currentObstacle}\n${prompt}` }];
        const data = await sendToAI(PHASE_3_SYSTEM, messages);
        const text = getText(data);
        const judgment = extractJudgment(text, "JUDGMENT");
        const response = text.match(/RESPONSE:\s*([\s\S]*)/i)?.[1]?.trim() ?? "";
        let nextObstacleIdx = state.currentObstacleIdx;
        let nextPhase: "p3" | "p4" = "p3";
        setState((prev) => {
          nextObstacleIdx = prev.currentObstacleIdx;
          if (judgment === "RESOLVED") {
            nextObstacleIdx = prev.currentObstacleIdx + 1;
            nextPhase = nextObstacleIdx < prev.obstacles.length ? "p3" : "p4";
          }
          return {
            ...prev,
            p3History: [
              ...prev.p3History,
              { role: "user", content: prompt },
              { role: "assistant", content: text }
            ],
            p3Avoidances: [...prev.p3Avoidances, { round: prev.currentObstacleIdx + 1, said: prompt }],
            currentObstacleIdx: nextObstacleIdx,
            phase3Judgment: judgment as any,
            phaseSpeech: response || text
          };
        });
        if (judgment === "RESOLVED") {
          setState((prev) => ({
            ...prev,
            p3History: nextPhase === "p3" ? [] : prev.p3History,
            phase: nextPhase
          }));
        }
      }

      if (state.phase === "p4") {
        const data = await sendToAI(PHASE_4_SYSTEM, [{ role: "user", content: prompt }]);
        const text = getText(data);
        const judgment = extractJudgment(text, "JUDGMENT");
        const response = text.match(/RESPONSE:\s*([\s\S]*)/i)?.[1]?.trim() ?? "";
        const broken = text.match(/BROKEN:\s*([\s\S]*)/i)?.[1]?.trim() ?? "";
        setState((prev) => ({
          ...prev,
          p4Lies: [...prev.p4Lies, { round: prev.p4Round + 1, said: prompt }],
          p4Round: prev.p4Round + 1,
          phase4Judgment: judgment as any,
          phaseSpeech: broken || response || text
        }));
        if (broken || judgment === "BROKEN") {
          setState((prev) => ({ ...prev, phase: "ending" }));
        }
      }

      setInput("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      setState((prev) => ({ ...prev, phaseSpeech: message }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col">
      <div className="pointer-events-auto flex items-center gap-2 px-5 pt-4 md:px-8">
        {(["phase1", "phase2", "phase3", "phase4"] as PhaseName[]).map((name) => (
          <button
            key={name}
            onClick={() => setPhase(name)}
            className={`rounded-full border border-white/8 px-2.5 py-1 text-[10px] uppercase tracking-[0.24em] transition ${
              state.phase === (name === "phase1" ? "p1" : name === "phase2" ? "p2" : name === "phase3" ? "p3" : "p4")
                ? "bg-white/10 text-white/80"
                : "bg-transparent text-white/35 hover:text-white/55"
            }`}
          >
            {phaseLabel[name]}
          </button>
        ))}
      </div>

      <div className="pointer-events-auto flex flex-1 items-center justify-center px-5 pb-12 md:px-8">
        <div className="w-full max-w-3xl">
          <p className="text-center text-3xl italic leading-tight text-white/92 md:text-5xl" style={{ fontFamily: "Georgia, serif" }}>
            {currentQuestion}
          </p>

          {state.phase === "p2" ? (
            <div className="mx-auto mt-8 h-1 w-full max-w-2xl">
              <div className="h-0.5 w-full bg-white/10">
                <div className="h-full bg-white/45" style={{ width: `${state.phase2Bars.sinPower}%` }} />
              </div>
              <div className="mt-2 h-0.5 w-full bg-white/10">
                <div className="h-full bg-white/25" style={{ width: `${state.phase2Bars.playerClarity}%` }} />
              </div>
            </div>
          ) : null}

          <div className="mx-auto mt-10 flex w-full max-w-2xl items-end gap-4 border-b border-white/15 pb-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder="type your answer"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25 md:text-base"
            />
            <button
              onClick={() => void handleSubmit()}
              className="shrink-0 text-[10px] uppercase tracking-[0.28em] text-white/45 transition hover:text-white/75"
            >
              send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
