import { useEffect, useMemo, useRef, useState } from "react";
import { styles } from "./styles.ts";
import { randomNumber } from "./utils.ts";
import { Modal } from "./Modal.tsx";

type CellState = "blue" | "yellow" | "green" | "red";

const GRID_SIZE = 10;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;
const WIN_SCORE = 10;

export default function GridGame() {
  const [nMs, setNMs] = useState<string>('3000');
  const [playerScore, setPlayerScore] = useState(0);
  const [computerScore, setComputerScore] = useState(0);

  const [cells, setCells] = useState<CellState[]>(
    () => Array.from({ length: TOTAL_CELLS }, () => "blue")
  );

  const [isRunning, setIsRunning] = useState(false);

  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [winner, setWinner] = useState<"Player" | "Computer" | null>(null);

  const timeoutRef = useRef<number | null>(null);
  const activeIdxRef = useRef<number | null>(null);
  const isRunningRef = useRef<boolean>(false);

  useEffect(() => {
    activeIdxRef.current = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const ended = useMemo(
    () => playerScore >= WIN_SCORE || computerScore >= WIN_SCORE,
    [playerScore, computerScore]
  );

  useEffect(() => {
    if (!ended) return;

    setIsRunning(false);
    isRunningRef.current = false;

    setCells((prev) => {
      const idx = activeIdxRef.current;
      if (idx === null) return prev;
      if (prev[idx] !== "yellow") return prev;
      const next = prev.slice();
      next[idx] = "red";
      return next;
    });
    setActiveIdx(null);

    const w = playerScore >= WIN_SCORE ? "Player" : "Computer";
    setWinner(w);
    setModalOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended]);

  function clearTimer() {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }

  function pickNextBlueIndex(currentCells: CellState[]): number | null {
    const available: number[] = [];
    for (let i = 0; i < currentCells.length; i++) {
      if (currentCells[i] === "blue") available.push(i);
    }
    if (available.length === 0) return null;
    return available[randomNumber(available.length)];
  }

  function scheduleTurn() {
    setCells((prev) => {
      const next = prev.slice();

      if (!isRunningRef.current) return prev;

      const idx = pickNextBlueIndex(next);
      if (idx === null) {
        setIsRunning(false);
        return next;
      }

      next[idx] = "yellow";
      setActiveIdx(idx);

      clearTimer();
      timeoutRef.current = window.setTimeout(() => {
        const aIdx = activeIdxRef.current;
        if (aIdx === null) return;
        setCells((cellsNow) => {
          if (!isRunningRef.current) return cellsNow;
          if (cellsNow[aIdx] !== "yellow") return cellsNow;

          const updated = cellsNow.slice();
          updated[aIdx] = "red";
          return updated;
        });

        setActiveIdx(null);
        setComputerScore((c) => c + 1);

        window.setTimeout(() => {
          if (!isRunningRef.current) return;
          scheduleTurn();
        }, 0);
      }, Math.max(1, +nMs));

      return next;
    });
  }

  function handleStart() {
    if (ended) return;

    if (!isRunning) {
      setIsRunning(true);
      isRunningRef.current = true;
      scheduleTurn();
    }
  }

  function handleCellClick(idx: number) {
    if (!isRunning) return;
    if (ended) return;

    setCells((prev) => {
      if (prev[idx] !== "yellow") return prev;

      const next = prev.slice();
      next[idx] = "green";
      return next;
    });

    if (activeIdxRef.current === idx) {
      clearTimer();
      setActiveIdx(null);
      setPlayerScore((p) => p + 1);

      window.setTimeout(() => {
        if (!isRunningRef.current) return;
        scheduleTurn();
      }, 0);
    }
  }

  function handleReset() {
    clearTimer();
    setIsRunning(false);
    isRunningRef.current = false;

    setPlayerScore(0);
    setComputerScore(0);
    setActiveIdx(null);

    setCells(Array.from({ length: TOTAL_CELLS }, () => "blue"));

    setModalOpen(false);
    setWinner(null);
  }

  function closeModal() {
    setModalOpen(false);
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.topbar}>
          <div style={styles.controls}>
            <button
              onClick={handleStart}
              disabled={isRunning || ended}
              style={{
                ...styles.button,
                opacity: isRunning || ended ? 0.6 : 1,
                cursor: isRunning || ended ? "not-allowed" : "pointer",
              }}
            >
              Start
            </button>

            <label style={styles.label}>
              N (ms)
              <input
                type="number"
                min={50}
                step={50}
                value={nMs}
                disabled={isRunning}
                onChange={({ target: { value } }) => setNMs(value)}
                style={styles.input}
              />
            </label>

            <button onClick={handleReset} style={styles.buttonSecondary}>
              Reset
            </button>
          </div>

          <div style={styles.score}>
            <span>
              Player: <b>{playerScore}</b>
            </span>
            <span style={{ opacity: 0.7 }}>vs</span>
            <span>
              Computer: <b>{computerScore}</b>
            </span>
          </div>
        </div>

        <div style={styles.hint}>
          Click <b>Start</b>. A random cell turns{" "}
          <span style={{ color: "#facc15", fontWeight: 700 }}>yellow</span>. You
          have N ms to click it.
        </div>

        <div style={styles.grid} role="grid" aria-label="10 by 10 grid">
          {cells.map((state, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              disabled={['green', 'red', !isRunning].includes(state)}
              style={{
                ...styles.cell,
                backgroundColor:
                  state === "blue"
                    ? "#1d4ed8"
                    : state === "yellow"
                      ? "#facc15"
                      : state === "green"
                        ? "#16a34a"
                        : "#dc2626",
                cursor:
                  state === "green" || state === "red" || !isRunning
                    ? "default"
                    : "pointer",
              }}
              aria-label={`Cell ${idx + 1} ${state}`}
            />
          ))}
        </div>
      </div>
      {modalOpen && (
        <Modal winner={winner} player={playerScore} computer={computerScore}
               closeModal={closeModal}
               handleReset={handleReset}/>)}
    </div>
  )
}