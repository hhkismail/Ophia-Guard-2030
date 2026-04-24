"use client";

import { useState } from "react";

type RiskResult = {
  risk_score: number;
  action: "pass" | "challenge" | "block";
  question?: string;
  reason: string;
};

export default function Home() {
  const [form, setForm] = useState({
    recipient_name: "",
    recipient_account: "",
    amount: "",
    category: "Transfer",
    user_note: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RiskResult | null>(null);
  const [showChallenge, setShowChallenge] = useState(false);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [finalStatus, setFinalStatus] = useState<"confirmed" | "cancelled" | null>(null);
  const [scanStep, setScanStep] = useState(0);

  const scanSteps = [
    "Initialising Ophia-Guard...",
    "Cross-referencing recipient database...",
    "Analysing transaction context...",
    "Computing risk score...",
  ];

  const handleScan = async () => {
    if (!form.recipient_name || !form.amount) return;
    setLoading(true);
    setResult(null);
    setShowChallenge(false);
    setFinalStatus(null);
    setScanStep(0);

    // Simulate scan steps for UX
    for (let i = 0; i < scanSteps.length; i++) {
      await new Promise((r) => setTimeout(r, 700));
      setScanStep(i + 1);
    }

    try {
      const res = await fetch("/api/guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: parseFloat(form.amount),
        }),
      });
      const data = await res.json();
      setResult(data);
      if (data.action === "challenge") setShowChallenge(true);
    } catch {
      setResult({
        risk_score: 0,
        action: "pass",
        reason: "Unable to reach server. Please try again.",
      });
    }
    setLoading(false);
  };

  const getRiskColor = (score: number) => {
    if (score < 40) return "#0F6E56";
    if (score < 70) return "#BA7517";
    return "#A32D2D";
  };

  const getRiskLabel = (score: number) => {
    if (score < 40) return "LOW RISK";
    if (score < 70) return "MODERATE RISK";
    return "HIGH RISK";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a1628",
      fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
      color: "#e8e8e0",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Import font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;500&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body { background: transparent; }

        .scan-btn {
          background: #ffffff;
          color: #0a1628;
          border: none;
          padding: 14px 32px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 2px;
          cursor: pointer;
          transition: all 0.2s;
          width: 100%;
        }
        .scan-btn:hover { background: #c8f0d8; }
        .scan-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .field-input {
          background: 0a1628;
          border: none;
          border-bottom: 1px solid #2a2a35;
          color: #e8e8e0;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 14px;
          padding: 10px 0;
          width: 100%;
          outline: none;
          transition: border-color 0.2s;
        }
        .field-input:focus { border-bottom-color: #c8f0d8; }
        .field-input::placeholder { color: #3a3a45; }

        .field-select {
          background: transparent;
          border: none;
          border-bottom: 1px solid #2a2a35;
          color: #e8e8e0;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 14px;
          padding: 10px 0;
          width: 100%;
          outline: none;
          cursor: pointer;
          appearance: none;
        }

        .pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .slide-up {
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .risk-bar-fill {
          transition: width 1s ease-out;
        }

        .confirm-btn {
          background: transparent;
          border: 1px solid #c8f0d8;
          color: #c8f0d8;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          letter-spacing: 1.5px;
          padding: 10px 24px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .confirm-btn:hover { background: #c8f0d8; color: #0a0a0f; }

        .cancel-btn {
          background: transparent;
          border: 1px solid #A32D2D;
          color: #E24B4A;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          letter-spacing: 1.5px;
          padding: 10px 24px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .cancel-btn:hover { background: #A32D2D; color: #fff; }

        .challenge-input {
          background: transparent;
          border: none;
          border-bottom: 1px solid #2a2a35;
          color: #e8e8e0;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          padding: 10px 0;
          width: 100%;
          outline: none;
        }
        .challenge-input:focus { border-bottom-color: #E24B4A; }
      `}</style>

      {/* Header */}
      <header style={{
        padding: "24px 40px",
        borderBottom: "1px solid #112240",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "8px", height: "8px",
            background: "#c8f0d8",
            borderRadius: "50%",
          }} className="pulse" />
          <span style={{ fontSize: "13px", letterSpacing: "3px", color: "#c8f0d8", fontWeight: 600 }}>
            OPHIA-GUARD
          </span>
        </div>
        <span style={{ fontSize: "13px", color: "#3a3a45", letterSpacing: "1px" }}>
          SECURE DIGITAL v1.0
        </span>
      </header>

      {/* Main Content */}
      <main style={{
        flex: 1,
        display: "flex",
        gap: "0",
        maxWidth: "1100px",
        width: "100%",
        margin: "0 auto",
        padding: "60px 40px",
      }}>

        {/* Left: Form */}
        <div style={{ flex: 1, paddingRight: "80px", borderRight: "1px solid #1a1a25" }}>
          <p style={{ fontSize: "20px", letterSpacing: "3px", color: "#FFD300", marginBottom: "12px" }}>
            TRANSACTION SCANNER
          </p>
          <h1 style={{
            fontSize: "50px",
            fontWeight: 300,
            lineHeight: 1.3,
            marginBottom: "48px",
            color: "#ffffff",
          }}>
            <em>Before you send,</em><br />
            <span style={{ color: "#ffffff", fontWeight: 700, fontSize: "42px" }}>let us verify.</span>
          </h1>

          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            <div>
              <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#d9dddc", display: "block", marginBottom: "8px" }}>
                RECIPIENT NAME
              </label>
              <input
                className="field-input"
                placeholder="e.g. BiBi Netanyahu"
                value={form.recipient_name}
                onChange={e => setForm({ ...form, recipient_name: e.target.value })}
              />
            </div>

            <div>
              <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#d9dddc", display: "block", marginBottom: "8px" }}>
                ACCOUNT / WALLET
              </label>
              <input
                className="field-input"
                placeholder="e.g. 1234-5678-9012 or FastCrypto123"
                value={form.recipient_account}
                onChange={e => setForm({ ...form, recipient_account: e.target.value })}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px" }}>
              <div>
                <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#d9dddc", display: "block", marginBottom: "8px" }}>
                  AMOUNT (RM)
                </label>
                <input
                  className="field-input"
                  type="number"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#d9dddc", display: "block", marginBottom: "8px" }}>
                  CATEGORY
                </label>
                <select
                  className="field-select"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                >
                  <option>Transfer</option>
                  <option>Bills</option>
                  <option>Investment</option>
                  <option>Shopping</option>
                  <option>Groceries</option>
                  <option>Rent</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: "10px", letterSpacing: "2px", color: "#d9dddc", display: "block", marginBottom: "8px" }}>
                PURPOSE / NOTE
              </label>
              <input
                className="field-input"
                placeholder="What is this payment for?"
                value={form.user_note}
                onChange={e => setForm({ ...form, user_note: e.target.value })}
              />
            </div>

            <button
              className="scan-btn"
              onClick={handleScan}
              disabled={loading}
            >
              {loading ? "SCANNING..." : "▶  RUN SECURITY SCAN"}
            </button>
          </div>
        </div>

        {/* Right: Result Panel */}
        <div style={{ flex: 1, paddingLeft: "80px", display: "flex", flexDirection: "column", justifyContent: "center" }}>

          {/* Idle state */}
          {!loading && !result && (
            <div style={{ color: "#ffffff" }}>
              <p style={{ fontSize: "40px", letterSpacing: "3px", color: "#ffffff", 
                fontWeight: 700, marginBottom: "37px" }}> 
                OPHIA-GUARD READY!</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {["Recipient blacklist check", "Contextual anomaly detection", "Agentic risk scoring", "Real-time challenge system", "Transaction pattern analysis", "Instant scam alerts"].map(f => (
                  <div key={f} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "16px" }}>
                    <span style={{ color: "#ffffff" }}>—</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#c8f0d8", marginBottom: "8px" }} className="pulse">
                SCANNING
              </p>
              {scanSteps.map((step, i) => (
                <div key={step} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontSize: "13px",
                  color: i < scanStep ? "#ffffff" : "#2a2a35",
                  transition: "color 0.3s",
                }}>
                  <span style={{ color: i < scanStep ? "#c8f0d8" : "#2a2a35" }}>
                    {i < scanStep ? "✓" : "○"}
                  </span>
                  {step}
                </div>
              ))}
            </div>
          )}

          {/* Result state */}
          {result && !loading && (
            <div className="slide-up">

              {/* Risk Score */}
              <div style={{ marginBottom: "40px" }}>
                <p style={{ fontSize: "10px", letterSpacing: "3px", color: "#3a3a45", marginBottom: "16px" }}>
                  RISK ASSESSMENT
                </p>
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "16px" }}>
                  <span style={{
                    fontSize: "64px",
                    fontWeight: 300,
                    color: getRiskColor(result.risk_score),
                    lineHeight: 1,
                  }}>
                    {result.risk_score}
                  </span>
                  <span style={{ fontSize: "18px", color: "#3a3a45" }}>/100</span>
                </div>
                <div style={{ height: "2px", background: "#1a1a25", marginBottom: "8px" }}>
                  <div
                    className="risk-bar-fill"
                    style={{
                      height: "100%",
                      width: `${result.risk_score}%`,
                      background: getRiskColor(result.risk_score),
                    }}
                  />
                </div>
                <span style={{
                  fontSize: "10px",
                  letterSpacing: "2px",
                  color: getRiskColor(result.risk_score),
                }}>
                  {getRiskLabel(result.risk_score)}
                </span>
              </div>

              {/* Reason */}
              <div style={{
                borderLeft: "2px solid #2a2a35",
                paddingLeft: "20px",
                marginBottom: "40px",
              }}>
                <p style={{ fontSize: "10px", letterSpacing: "2px", color: "#3a3a45", marginBottom: "8px" }}>
                  GUARDIAN ANALYSIS
                </p>
                <p style={{ fontSize: "13px", lineHeight: 1.7, color: "#888880" }}>
                  {result.reason}
                </p>
              </div>

              {/* Challenge UI */}
              {showChallenge && !finalStatus && (
                <div style={{
                  border: "1px solid #A32D2D",
                  padding: "24px",
                  marginBottom: "24px",
                }}>
                  <p style={{ fontSize: "10px", letterSpacing: "2px", color: "#E24B4A", marginBottom: "16px" }}>
                    ⚠ GUARDIAN CHALLENGE
                  </p>
                  <p style={{ fontSize: "13px", lineHeight: 1.7, marginBottom: "20px", color: "#e8e8e0" }}>
                    {result.question}
                  </p>
                  <input
                    className="challenge-input"
                    placeholder="Type your response..."
                    value={challengeAnswer}
                    onChange={e => setChallengeAnswer(e.target.value)}
                  />
                  <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                    <button className="confirm-btn" onClick={() => setFinalStatus("confirmed")}>
                      CONFIRM SEND
                    </button>
                    <button className="cancel-btn" onClick={() => setFinalStatus("cancelled")}>
                      CANCEL
                    </button>
                  </div>
                </div>
              )}

              {/* Pass — no challenge */}
              {result.action === "pass" && (
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#0F6E56" }} />
                  <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#0F6E56" }}>
                    TRANSACTION CLEARED
                  </span>
                </div>
              )}

              {/* Final status after challenge */}
              {finalStatus === "confirmed" && (
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#0F6E56" }} />
                  <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#0F6E56" }}>
                    TRANSACTION CONFIRMED BY USER
                  </span>
                </div>
              )}
              {finalStatus === "cancelled" && (
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#A32D2D" }} />
                  <span style={{ fontSize: "12px", letterSpacing: "2px", color: "#E24B4A" }}>
                    TRANSACTION BLOCKED BY USER
                  </span>
                </div>
              )}

            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        padding: "16px 40px",
        borderTop: "1px solid #1a1a25",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <span style={{ fontSize: "13px", color: "#FFD300", letterSpacing: "1px" }}>
          PROJECT 2030 — SECURE DIGITAL TRACK
        </span>
        <span style={{ fontSize: "13px", color: "#FFD300", letterSpacing: "1px" }}>
          POWERED BY OPHIA
        </span>
      </footer>
    </div>
  );
}
