import { useState, useEffect, useRef, useCallback } from "react";

function generateAnswer() {
  const nums = [...Array(10).keys()].sort(() => Math.random() - 0.5).slice(0, 4);
  return nums.join("");
}

function calcAB(answer, input) {
  let A = 0, B = 0;
  for (let i = 0; i < 4; i++) {
    if (input[i] === answer[i]) A++;
    else if (answer.includes(input[i])) B++;
  }
  return { A, B };
}

function formatTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const DARK = {
  bg: "#12121F", bgCard: "#1C1C32", bgInput: "#26263E",
  bgHistory: "#14142A", bgDisplayBox: "#1C1C32", navBg: "#0D0D1A",
  text: "#ffffff", textSub: "#A0A0C0", textMuted: "#555", border: "#5050A0",
  btnNum: "#2D2D4B", btnNumBorder: "rgba(255,255,255,0.08)",
  btnClear: "#B45014", btnBack: "#A02828",
  btnGuess: "#307841", btnRestart: "#1982DC", btnGiveup: "#822390",
  historyBg: "#1A1A2E", historyWin: "#1A3A1A", historyLose: "#3A1A1A",
  historyWinText: "#90EE90", historyLoseText: "#FA8072",
  historyBorderWin: "#4CAF50", historyBorderLose: "#F44336", historyBorderNormal: "#5050A0",
  winBg: "#1A3A1A", winText: "#90EE90", loseBg: "#3A1A1A", loseText: "#FA8072",
  modalBg: "rgba(0,0,0,0.7)", modalCard: "#1C1C32", modalText: "#fff",
  titleColor: "#A078E6", timerColor: "#64D2FF", countColor: "#FFD25A",
  challengeColor: "#FF9664", statusBg: "#18182C", numShadow: "none", placeholder: "#666",
};

const LIGHT = {
  bg: "#F0F4FF", bgCard: "#FFFFFF", bgInput: "#FFFFFF",
  bgHistory: "#F8F9FF", bgDisplayBox: "#EEF2FF", navBg: "#E8EDFF",
  text: "#1a1a2e", textSub: "#4A5080", textMuted: "#B0B8D0", border: "#A0B0E0",
  btnNum: "#DDEAFF", btnNumBorder: "rgba(100,130,220,0.2)",
  btnClear: "#FF8C42", btnBack: "#FF6B6B",
  btnGuess: "#3DAA5C", btnRestart: "#3B9FE8", btnGiveup: "#A855C8",
  historyBg: "#F0F4FF", historyWin: "#E8F5E9", historyLose: "#FFEBEE",
  historyWinText: "#2E7D32", historyLoseText: "#C62828",
  historyBorderWin: "#66BB6A", historyBorderLose: "#EF5350", historyBorderNormal: "#90A4E8",
  winBg: "#E8F5E9", winText: "#2E7D32", loseBg: "#FFEBEE", loseText: "#C62828",
  modalBg: "rgba(0,0,0,0.4)", modalCard: "#FFFFFF", modalText: "#1a1a2e",
  titleColor: "#6B48CC", timerColor: "#1A7ACC", countColor: "#C07800",
  challengeColor: "#D05010", statusBg: "#EEF2FF",
  numShadow: "0 2px 8px rgba(100,130,220,0.18)", placeholder: "#aaa",
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const T = isDark ? DARK : LIGHT;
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
  const [showRules, setShowRules] = useState(false);
  const inputRef = useRef(null);
  const historyRef = useRef(null);

  useEffect(() => {
    if (isOver) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [isOver, answer]);

  useEffect(() => {
    if (!showWin) return;
    let opacity = 0, fadingIn = true;
    const id = setInterval(() => {
      if (fadingIn) { opacity = Math.min(opacity + 0.08, 1); if (opacity >= 1) fadingIn = false; }
      else { opacity = Math.max(opacity - 0.06, 0); if (opacity <= 0) { clearInterval(id); setShowWin(false); } }
      setWinOpacity(opacity);
    }, 50);
    return () => clearInterval(id);
  }, [showWin]);

  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history]);

  useEffect(() => { if (!isOver) inputRef.current?.focus(); }, [isOver, answer]);

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 400); };
  const triggerFlash = async () => {
    for (let i = 0; i < 3; i++) {
      setFlashBg(true); await new Promise(r => setTimeout(r, 120));
      setFlashBg(false); await new Promise(r => setTimeout(r, 120));
    }
  };
  const showError = (msg) => { setStatus({ msg: "⚠ " + msg, color: "#FFA500" }); triggerShake(); };

  const startNewGame = useCallback(() => {
    setAnswer(generateAnswer()); setInput(""); setHistory([]);
    setGuessCount(0); setSeconds(0); setIsOver(false); setIsWin(false);
    setShowWin(false); setFlashBg(false);
    setStatus({ msg: "遊戲開始！請輸入 4 個不重複數字", color: isDark ? "#fff" : "#1a1a2e" });
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [isDark]);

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
    setStatus({ msg: `第 ${newCount} 次：${input} → ${resultStr}`, color: isDark ? "#B4DCFF" : "#2255AA" });
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 10);
    if (A === 4) {
      setIsOver(true); setIsWin(true); setShowWin(true); setWinOpacity(0);
      triggerFlash();
      setStatus({ msg: `🎉 恭喜！答案就是 ${answer}！`, color: isDark ? "#90EE90" : "#2E7D32" });
    } else if (challengeMode && newCount >= 10) {
      setIsOver(true); setIsWin(false);
      setStatus({ msg: `😢 挑戰失敗！答案是 ${answer}`, color: "#FA8072" });
    }
  }, [isOver, input, answer, guessCount, challengeMode, isDark]);

  const numpadPress = (key) => {
    if (isOver) return;
    if (key === "C") { setInput(""); return; }
    if (key === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (input.length < 4) setInput(p => p + key);
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") { checkGuess(); e.preventDefault(); } };
  const handleInputChange = (e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 4));
const giveUp = () => {
    if (isOver) return;
    setIsOver(true); setIsWin(false);
    setStatus({ msg: `已揭曉答案：${answer}`, color: "#FFA500" });
  };
  const displayChars = Array(4).fill(0).map((_, i) => input[i] ?? "_");
  const numpadKeys = ["1","2","3","4","5","6","7","8","9","C","0","⌫"];

  return (
    <>
      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)} 60%{transform:translateX(-8px)} 80%{transform:translateX(8px)}
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${T.bgHistory}; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 3px; }
        input::placeholder { color: ${T.placeholder}; }
        button { transition: all 0.15s; cursor: pointer; }
        button:hover { opacity: 0.88; transform: translateY(-1px); }
        button:active { opacity: 0.75; transform: translateY(0); }
        button:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        @media (max-width: 600px) {
          .game-layout { flex-direction: column !important; }
          .game-left { max-width: 100% !important; }
          .history-panel { max-height: 280px !important; }
        }
      `}</style>

      {showWin && (
        <div style={{
          position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          fontSize: "clamp(36px,10vw,72px)", fontWeight: "bold",
          color: `rgba(255,215,0,${winOpacity})`, pointerEvents: "none",
          zIndex: 999, textShadow: "0 0 30px gold", whiteSpace: "nowrap",
          fontFamily: "'Microsoft JhengHei', sans-serif",
        }}>🎉 通關！</div>
      )}

      {showRules && (
        <div onClick={() => setShowRules(false)} style={{
          position: "fixed", inset: 0, backgroundColor: T.modalBg,
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 1000, padding: "16px",
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            backgroundColor: T.modalCard, borderRadius: "16px",
            padding: "24px 20px", maxWidth: "400px", width: "100%",
            boxShadow: "0 8px 40px rgba(0,0,0,0.3)",
            color: T.modalText, fontFamily: "'Microsoft JhengHei', sans-serif",
          }}>
            <div style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "14px", color: T.titleColor }}>
              📖 遊戲規則
            </div>
            {[
              ["🎯 目標", "猜出電腦隱藏的 4 位不重複數字"],
              ["🔢 規則", "每次輸入 4 個不重複的數字（0-9）送出猜測"],
              ["🅰 A 的意義", "數字正確且位置正確"],
              ["🅱 B 的意義", "數字正確但位置不對"],
              ["🏆 勝利條件", "出現 4A0B 即完全猜中，遊戲結束！"],
              ["⚔️ 挑戰模式", "限制 10 次機會，超過即失敗"],
            ].map(([title, desc]) => (
              <div key={title} style={{ marginBottom: "10px" }}>
                <div style={{ fontWeight: "bold", fontSize: "13px", color: T.timerColor, marginBottom: "2px" }}>{title}</div>
                <div style={{ fontSize: "13px", color: T.modalText, lineHeight: 1.5 }}>{desc}</div>
              </div>
            ))}
            <div style={{
              marginTop: "6px", padding: "10px", borderRadius: "8px",
              backgroundColor: isDark ? "#1A2A1A" : "#E8F5E9",
              fontSize: "12px", color: isDark ? "#90EE90" : "#2E7D32", lineHeight: 1.6,
            }}>
              💡 範例：答案 1234，猜 1356<br/>
              → 1 位置對、3 有但位置錯 → <strong>1A1B</strong>
            </div>
            <button onClick={() => setShowRules(false)} style={{
              marginTop: "14px", width: "100%", padding: "12px",
              backgroundColor: T.btnGuess, color: "#fff", border: "none",
              borderRadius: "10px", fontSize: "15px", fontWeight: "bold",
              fontFamily: "'Microsoft JhengHei', sans-serif",
            }}>了解了，開始玩！</button>
          </div>
        </div>
      )}

      <div style={{
        minHeight: "100vh",
        backgroundColor: flashBg ? (isDark ? "#284828" : "#d4edda") : T.bg,
        transition: "background-color 0.3s",
        color: T.text, fontFamily: "'Microsoft JhengHei', 'Segoe UI', sans-serif",
      }}>
        {/* 頂部列 */}
        <div style={{
          backgroundColor: T.navBg, padding: "10px 16px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: `1px solid ${T.border}`, position: "sticky", top: 0, zIndex: 100,
        }}>
          <div style={{ fontSize: "clamp(15px,4vw,20px)", fontWeight: "bold", color: T.titleColor }}>
            1A2B 終極密碼
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button onClick={() => setShowRules(true)} style={{
              backgroundColor: "transparent", border: `1px solid ${T.border}`,
              borderRadius: "8px", padding: "6px 10px", color: T.textSub,
              fontSize: "12px", fontFamily: "'Microsoft JhengHei', sans-serif",
            }}>📖 規則</button>
            <button onClick={() => setIsDark(d => !d)} style={{
              backgroundColor: isDark ? "#2D2D4B" : "#DDEAFF",
              border: `1px solid ${T.border}`, borderRadius: "20px",
              padding: "6px 12px", color: T.text, fontSize: "12px",
              fontFamily: "'Microsoft JhengHei', sans-serif",
              display: "flex", alignItems: "center", gap: "4px",
            }}>
              {isDark ? "☀️ 白天" : "🌙 夜晚"}
            </button>
          </div>
        </div>

        {/* 主內容 */}
        <div className="game-layout" style={{
          display: "flex", gap: "14px", padding: "14px",
          maxWidth: "880px", margin: "0 auto", flexWrap: "wrap",
          alignItems: "flex-start",
        }}>
          {/* 左側 */}
          <div className="game-left" style={{ flex: "1 1 320px", minWidth: "260px", maxWidth: "420px" }}>
            <div style={{ display: "flex", gap: "16px", marginBottom: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "16px", fontWeight: "bold", color: T.timerColor }}>⏱ {formatTime(seconds)}</span>
              <span style={{ fontSize: "14px", color: T.countColor }}>猜測：{guessCount} 次</span>
            </div>
            <label style={{ fontSize: "13px", color: T.challengeColor, display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
              <input type="checkbox" checked={challengeMode} onChange={e => setChallengeMode(e.target.checked)} disabled={guessCount > 0} />
              挑戰模式（限 10 次）
            </label>
            <div style={{
              backgroundColor: T.bgDisplayBox, borderRadius: "12px",
              padding: "14px 8px", textAlign: "center",
              fontSize: "clamp(26px,7vw,46px)", fontWeight: "bold",
              fontFamily: "Consolas, monospace", letterSpacing: "10px",
              marginBottom: "10px", border: `1px solid ${T.border}`,
              animation: shake ? "shake 0.4s" : "none",
            }}>
              {displayChars.map((c, i) => (
                <span key={i} style={{ color: c === "_" ? T.textMuted : T.text }}>
                  {c}{i < 3 ? " " : ""}
                </span>
              ))}
            </div>
            <input ref={inputRef} style={{
              width: "100%", backgroundColor: T.bgInput,
              border: `1px solid ${T.border}`, borderRadius: "10px",
              color: T.text, fontSize: "20px", textAlign: "center",
              padding: "10px", fontFamily: "Consolas, monospace",
              marginBottom: "10px", outline: "none",
            }} value={input} onChange={handleInputChange} onKeyDown={handleKeyDown}
              maxLength={4} placeholder="輸入4位數" disabled={isOver} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px", marginBottom: "10px" }}>
              {numpadKeys.map(k => {
                const isNum = !["C","⌫"].includes(k);
                const bg = k === "C" ? T.btnClear : k === "⌫" ? T.btnBack : T.btnNum;
                return (
                  <button key={k} onClick={() => numpadPress(k)} disabled={isOver} style={{
                    backgroundColor: bg, color: isNum ? T.text : "#fff",
                    border: isNum ? `1px solid ${T.btnNumBorder}` : "none",
                    borderRadius: "10px", padding: "13px 0",
                    fontSize: "17px", fontWeight: "bold",
                    fontFamily: "'Microsoft JhengHei', sans-serif",
                    boxShadow: isNum ? T.numShadow : "none",
                  }}>{k}</button>
                );
              })}
            </div>
            <button onClick={checkGuess} disabled={isOver} style={{
              width: "100%", backgroundColor: T.btnGuess, color: "#fff",
              border: "none", borderRadius: "10px", padding: "13px",
              fontSize: "15px", fontWeight: "bold", marginBottom: "8px",
              fontFamily: "'Microsoft JhengHei', sans-serif",
            }}>✔ 送出猜測</button>
            <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <button onClick={startNewGame} style={{
                flex: 1, backgroundColor: T.btnRestart, color: "#fff",
                border: "none", borderRadius: "10px", padding: "11px",
                fontSize: "13px", fontWeight: "bold",
                fontFamily: "'Microsoft JhengHei', sans-serif",
              }}>↺ 重新開始</button>
              <button onClick={giveUp} disabled={isOver} style={{
                flex: 1, backgroundColor: T.btnGiveup, color: "#fff",
                border: "none", borderRadius: "10px", padding: "11px",
                fontSize: "13px", fontWeight: "bold",
                fontFamily: "'Microsoft JhengHei', sans-serif",
              }}>🔍 放棄，看答案</button>
            </div>
            <div style={{
              backgroundColor: T.statusBg, borderRadius: "10px",
              padding: "11px", fontSize: "13px", fontWeight: "bold",
              color: status.color, minHeight: "44px", border: `1px solid ${T.border}`,
            }}>{status.msg}</div>
          </div>

          {/* 右側紀錄 */}
          <div className="history-panel" style={{
            flex: "1 1 220px", minWidth: "200px",
            backgroundColor: T.bgHistory, borderRadius: "12px",
            padding: "14px", display: "flex", flexDirection: "column",
            border: `1px solid ${T.border}`,
            maxHeight: "calc(100vh - 80px)", minHeight: "280px",
          }}>
            <div style={{ fontSize: "14px", fontWeight: "bold", color: T.textSub, marginBottom: "10px" }}>📋 猜測紀錄</div>
            <div ref={historyRef} style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "4px" }}>
              {history.length === 0
                ? <div style={{ color: T.textMuted, textAlign: "center", marginTop: "20px", fontSize: "12px" }}>尚無紀錄</div>
                : history.map(h => (
                  <div key={h.id} style={{
                    fontFamily: "Consolas, monospace", fontSize: "13px",
                    padding: "7px 10px", borderRadius: "8px",
                    backgroundColor: h.A === 4 ? T.historyWin : (h.B === 0 && h.A === 0) ? T.historyLose : T.historyBg,
                    color: h.A === 4 ? T.historyWinText : (h.B === 0 && h.A === 0) ? T.historyLoseText : T.text,
                    borderLeft: `3px solid ${h.A === 4 ? T.historyBorderWin : (h.B === 0 && h.A === 0) ? T.historyBorderLose : T.historyBorderNormal}`,
                  }}>
                    #{String(h.id).padStart(2,"0")}　{h.input}　→　{h.result}
                  </div>
                ))
              }
            </div>
            {isOver && (
              <div style={{
                marginTop: "10px", padding: "12px", borderRadius: "10px",
                backgroundColor: isWin ? T.winBg : T.loseBg,
                textAlign: "center", fontSize: "13px", fontWeight: "bold",
                color: isWin ? T.winText : T.loseText,
                border: `1px solid ${isWin ? T.historyBorderWin : T.historyBorderLose}`,
              }}>
                {isWin ? `🎉 太強了！${formatTime(seconds)} / ${guessCount} 次！` : `😢 正確答案：${answer}`}
                <br /><br />
                <button onClick={startNewGame} style={{
                  width: "100%", backgroundColor: T.btnRestart, color: "#fff",
                  border: "none", borderRadius: "8px", padding: "9px",
                  fontSize: "13px", fontWeight: "bold",
                  fontFamily: "'Microsoft JhengHei', sans-serif",
                }}>↺ 再玩一次</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}