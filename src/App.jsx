import { useState, useEffect, useRef, useCallback } from "react";

// ── 產生答案：4個不重複數字 ──────────────────────────────
function generateAnswer() {
  const nums = [...Array(10).keys()].sort(() => Math.random() - 0.5).slice(0, 4);
  return nums.join("");
}

// ── 計算 A、B ────────────────────────────────────────────
function calcAB(answer, input) {
  let A = 0, B = 0;
  for (let i = 0; i < 4; i++) {
    if (input[i] === answer[i]) A++;
    else if (answer.includes(input[i])) B++;
  }
  return { A, B };
}

// ── 格式化時間 ───────────────────────────────────────────
function formatTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function App() {
  const [answer, setAnswer] = useState(generateAnswer);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [guessCount, setGuessCount] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isOver, setIsOver] = useState(false);
  const [isWin, setIsWin] = useState(false);
  const [status, setStatus] = useState({ msg: "遊戲開始！請輸入 4 個不重複數字", color: "#fff" });
  const [challengeMode, setChallengeMode] = useState(false);
  const [shake, setShake] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [winOpacity, setWinOpacity] = useState(0);
  const [flashBg, setFlashBg] = useState(false);
  const inputRef = useRef(null);
  const historyRef = useRef(null);

  // ── 計時器 ──────────────────────────────────────────────
  useEffect(() => {
    if (isOver) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [isOver, answer]);

  // ── 通關動畫：淡入淡出 ──────────────────────────────────
  useEffect(() => {
    if (!showWin) return;
    let opacity = 0;
    let fadingIn = true;
    const id = setInterval(() => {
      if (fadingIn) {
        opacity = Math.min(opacity + 0.08, 1);
        if (opacity >= 1) fadingIn = false;
      } else {
        opacity = Math.max(opacity - 0.06, 0);
        if (opacity <= 0) {
          clearInterval(id);
          setShowWin(false);
        }
      }
      setWinOpacity(opacity);
    }, 50);
    return () => clearInterval(id);
  }, [showWin]);

  // ── 歷程自動捲到底 ──────────────────────────────────────
  useEffect(() => {
    if (historyRef.current)
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);

  // ── 自動 focus 輸入框 ────────────────────────────────────
  useEffect(() => {
    if (!isOver) inputRef.current?.focus();
  }, [isOver, answer]);

  // ── 震動錯誤提示 ─────────────────────────────────────────
  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  // ── 閃光背景（通關） ─────────────────────────────────────
  const triggerFlash = async () => {
    for (let i = 0; i < 3; i++) {
      setFlashBg(true);
      await new Promise(r => setTimeout(r, 120));
      setFlashBg(false);
      await new Promise(r => setTimeout(r, 120));
    }
  };

  // ── 顯示錯誤 ────────────────────────────────────────────
  const showError = (msg) => {
    setStatus({ msg: "⚠ " + msg, color: "#FFA500" });
    triggerShake();
  };

  // ── 開始新遊戲 ───────────────────────────────────────────
  const startNewGame = useCallback(() => {
    setAnswer(generateAnswer());
    setInput("");
    setHistory([]);
    setGuessCount(0);
    setSeconds(0);
    setIsOver(false);
    setIsWin(false);
    setShowWin(false);
    setFlashBg(false);
    setStatus({ msg: "遊戲開始！請輸入 4 個不重複數字", color: "#fff" });
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  // ── 送出猜測 ─────────────────────────────────────────────
  const checkGuess = useCallback(() => {
    if (isOver) return;
    if (input.length !== 4) { showError("請輸入 4 位數字！"); return; }
    if (!/^\d+$/.test(input)) { showError("只能輸入數字！"); return; }
    if (new Set(input).size !== 4) { showError("數字不可以重複！"); return; }

    const { A, B } = calcAB(answer, input);
    const newCount = guessCount + 1;
    const resultStr = `${A}A${B}B`;

    setGuessCount(newCount);
    setHistory(h => [...h, { id: newCount, input, A, B, result: resultStr }]);
    setStatus({ msg: `第 ${newCount} 次：${input} → ${resultStr}`, color: "#B4DCFF" });
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 10);

    if (A === 4) {
      setIsOver(true);
      setIsWin(true);
      setShowWin(true);
      setWinOpacity(0);
      triggerFlash();
      setStatus({ msg: `🎉 恭喜！答案就是 ${answer}！`, color: "#90EE90" });
    } else if (challengeMode && newCount >= 10) {
      setIsOver(true);
      setIsWin(false);
      setStatus({ msg: `😢 挑戰失敗！答案是 ${answer}`, color: "#FA8072" });
    }
  }, [isOver, input, answer, guessCount, challengeMode]);

  // ── 數字鍵盤 ─────────────────────────────────────────────
  const numpadPress = (key) => {
    if (isOver) return;
    if (key === "C") { setInput(""); return; }
    if (key === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (input.length < 4) setInput(p => p + key);
  };

  // ── 鍵盤輸入 ─────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === "Enter") { checkGuess(); e.preventDefault(); }
  };

  const handleInputChange = (e) => {
    const filtered = e.target.value.replace(/\D/g, "").slice(0, 4);
    setInput(filtered);
  };

  // ── 放棄看答案 ───────────────────────────────────────────
  const giveUp = () => {
    if (isOver) return;
    if (window.confirm("確定要放棄並查看答案嗎？")) {
      setIsOver(true);
      setIsWin(false);
      setStatus({ msg: `已揭曉答案：${answer}`, color: "#FFA500" });
    }
  };

  // ── 顯示區：_ _ _ _ ──────────────────────────────────────
  const displayChars = Array(4).fill(0).map((_, i) => input[i] ?? "_");

  // ── 數字鍵盤配置 ─────────────────────────────────────────
  const numpadKeys = ["1","2","3","4","5","6","7","8","9","C","0","⌫"];

  // ── 樣式 ─────────────────────────────────────────────────
  const S = {
    app: {
      minHeight: "100vh",
      backgroundColor: flashBg ? "#284828" : "#12121F",
      transition: "background-color 0.1s",
      color: "#fff",
      fontFamily: "'Microsoft JhengHei', 'Segoe UI', sans-serif",
      display: "flex",
      justifyContent: "center",
      padding: "20px 16px",
    },
    inner: {
      width: "100%",
      maxWidth: "960px",
      display: "flex",
      gap: "24px",
      flexWrap: "wrap",
    },
    left: { flex: "0 0 420px", minWidth: "300px" },
    right: {
      flex: "1 1 300px",
      backgroundColor: "#14142A",
      borderRadius: "12px",
      padding: "16px",
      display: "flex",
      flexDirection: "column",
    },
    title: {
      fontSize: "clamp(24px, 5vw, 38px)",
      fontWeight: "bold",
      color: "#A078E6",
      marginBottom: "8px",
      border: "2px solid gold",
      display: "inline-block",
      padding: "4px 16px",
      borderRadius: "6px",
    },
    timerRow: { display: "flex", gap: "24px", marginBottom: "8px", alignItems: "center" },
    timer: { fontSize: "18px", fontWeight: "bold", color: "#64D2FF" },
    count: { fontSize: "16px", color: "#FFD25A" },
    challengeLabel: { fontSize: "14px", color: "#FF9664", display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px", cursor: "pointer" },
    displayBox: {
      backgroundColor: "#1C1C32",
      borderRadius: "10px",
      padding: "16px",
      textAlign: "center",
      fontSize: "clamp(32px, 8vw, 52px)",
      fontWeight: "bold",
      fontFamily: "Consolas, monospace",
      letterSpacing: "16px",
      marginBottom: "12px",
      animation: shake ? "shake 0.4s" : "none",
    },
    inputRow: { display: "flex", gap: "8px", marginBottom: "12px" },
    textInput: {
      flex: 1,
      backgroundColor: "#26263E",
      border: "1px solid #5050A0",
      borderRadius: "8px",
      color: "#fff",
      fontSize: "24px",
      textAlign: "center",
      padding: "8px",
      fontFamily: "Consolas, monospace",
      outline: "none",
    },
    numpad: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "8px",
      marginBottom: "12px",
    },
    btn: (color) => ({
      backgroundColor: color,
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      padding: "14px",
      fontSize: "18px",
      fontWeight: "bold",
      cursor: "pointer",
      fontFamily: "'Microsoft JhengHei', sans-serif",
    }),
    actionRow: { display: "flex", flexDirection: "column", gap: "8px" },
    bigBtn: (color) => ({
      backgroundColor: color,
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      padding: "14px",
      fontSize: "16px",
      fontWeight: "bold",
      cursor: "pointer",
      fontFamily: "'Microsoft JhengHei', sans-serif",
      width: "100%",
    }),
    smallBtnRow: { display: "flex", gap: "8px" },
    status: {
      backgroundColor: "#18182C",
      borderRadius: "8px",
      padding: "12px",
      fontSize: "15px",
      fontWeight: "bold",
      color: status.color,
      marginTop: "8px",
      minHeight: "48px",
    },
    historyTitle: { fontSize: "16px", fontWeight: "bold", color: "#A0A0C0", marginBottom: "8px" },
    historyList: {
      flex: 1,
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    historyItem: (A, B) => ({
      fontFamily: "Consolas, monospace",
      fontSize: "15px",
      padding: "6px 10px",
      borderRadius: "6px",
      backgroundColor: A === 4 ? "#1A3A1A" : B === 0 && A === 0 ? "#3A1A1A" : "#1A1A2E",
      color: A === 4 ? "#90EE90" : B === 0 && A === 0 ? "#FA8072" : "#fff",
      borderLeft: `3px solid ${A === 4 ? "#4CAF50" : B === 0 && A === 0 ? "#F44336" : "#5050A0"}`,
    }),
    winOverlay: {
      position: "fixed",
      top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      fontSize: "clamp(48px, 12vw, 80px)",
      fontWeight: "bold",
      color: `rgba(255, 215, 0, ${winOpacity})`,
      pointerEvents: "none",
      zIndex: 999,
      textShadow: "0 0 30px gold",
      whiteSpace: "nowrap",
    },
  };

  return (
    <>
      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-8px)}
          80%{transform:translateX(8px)}
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1A1A2E; }
        ::-webkit-scrollbar-thumb { background: #5050A0; border-radius: 3px; }
      `}</style>

      {showWin && <div style={S.winOverlay}>🎉 通關！</div>}

      <div style={S.app}>
        <div style={S.inner}>

          {/* ── 左側：主遊戲區 ── */}
          <div style={S.left}>
            <div style={S.title}>1A2B 終極密碼</div>

            <div style={{ height: "12px" }} />

            <div style={S.timerRow}>
              <span style={S.timer}>⏱ {formatTime(seconds)}</span>
              <span style={S.count}>猜測：{guessCount} 次</span>
            </div>

            <label style={S.challengeLabel}>
              <input
                type="checkbox"
                checked={challengeMode}
                onChange={e => setChallengeMode(e.target.checked)}
                disabled={guessCount > 0}
              />
              挑戰模式（限 10 次）
            </label>

            {/* 大字顯示 */}
            <div style={S.displayBox}>
              {displayChars.map((c, i) => (
                <span key={i} style={{ color: c === "_" ? "#555" : "#fff" }}>
                  {c}{i < 3 ? " " : ""}
                </span>
              ))}
            </div>

            {/* 文字輸入框 */}
            <div style={S.inputRow}>
              <input
                ref={inputRef}
                style={S.textInput}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                maxLength={4}
                placeholder="輸入4位數"
                disabled={isOver}
              />
            </div>

            {/* 數字鍵盤 */}
            <div style={S.numpad}>
              {numpadKeys.map(k => {
                const color =
                  k === "C" ? "#B45014" :
                  k === "⌫" ? "#A02828" :
                  "#2D2D4B";
                return (
                  <button
                    key={k}
                    style={S.btn(color)}
                    onClick={() => numpadPress(k)}
                    disabled={isOver}
                  >{k}</button>
                );
              })}
            </div>

            {/* 操作按鈕 */}
            <div style={S.actionRow}>
              <button style={S.bigBtn("#307841")} onClick={checkGuess} disabled={isOver}>
                ✔ 送出猜測
              </button>
              <div style={S.smallBtnRow}>
                <button style={S.bigBtn("#1982DC")} onClick={startNewGame}>
                  ↺ 重新開始
                </button>
                <button style={S.bigBtn("#822390")} onClick={giveUp} disabled={isOver}>
                  🔍 放棄，看答案
                </button>
              </div>
            </div>

            {/* 狀態列 */}
            <div style={S.status}>{status.msg}</div>
          </div>

          {/* ── 右側：猜測紀錄 ── */}
          <div style={S.right}>
            <div style={S.historyTitle}>📋 猜測紀錄</div>
            <div style={S.historyList} ref={historyRef}>
              {history.length === 0
                ? <div style={{ color: "#555", textAlign: "center", marginTop: "20px" }}>尚無紀錄</div>
                : history.map(h => (
                  <div key={h.id} style={S.historyItem(h.A, h.B)}>
                    #{String(h.id).padStart(2, "0")}　{h.input}　→　{h.result}
                  </div>
                ))
              }
            </div>

            {/* 通關/失敗訊息 */}
            {isOver && (
              <div style={{
                marginTop: "16px",
                padding: "16px",
                borderRadius: "10px",
                backgroundColor: isWin ? "#1A3A1A" : "#3A1A1A",
                textAlign: "center",
                fontSize: "16px",
                fontWeight: "bold",
                color: isWin ? "#90EE90" : "#FA8072",
              }}>
                {isWin
                  ? `🎉 太強了！花了 ${formatTime(seconds)}，猜了 ${guessCount} 次成功破關！`
                  : `😢 很遺憾，機會已用完。正確答案是：${answer}`
                }
                <br /><br />
                <button style={S.bigBtn("#1982DC")} onClick={startNewGame}>
                  ↺ 再玩一次
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}
