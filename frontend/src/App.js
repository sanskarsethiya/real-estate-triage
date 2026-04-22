import { useState } from "react";

const URGENCY_COLORS = {
  Low: { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7" },
  Medium: { bg: "#fef3c7", text: "#92400e", border: "#fcd34d" },
  High: { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" },
  Critical: { bg: "#fce7f3", text: "#831843", border: "#f9a8d4" },
};

const INTENT_ICONS = {
  Inquiry: "🔍",
  Complaint: "⚠️",
  Booking: "📅",
  Cancellation: "❌",
  Emergency: "🚨",
  General: "💬",
};

const SAMPLE_MESSAGES = [
  "Hi, I'm Sarah Johnson. I'd like to check the availability for Property ID PROP-2234 from March 10 to March 17. Could you confirm if it's available?",
  "This is absolutely unacceptable! The AC in unit PROP-1010 (Booking #BK-5521) has been broken for 3 days! We checked in on June 1st and I need this fixed NOW!",
  "EMERGENCY! There is water flooding from the ceiling in Room 204 at the Oceanview property (PROP-3301). We need immediate help!",
  "I need to cancel my booking BK-9923 for Property PROP-4450. Check-in was scheduled for July 20. Please process the cancellation.",
];

export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setOutput(null);
    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setOutput(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const urgencyStyle = output?.urgency ? URGENCY_COLORS[output.urgency] || URGENCY_COLORS.Low : null;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", padding: "32px 16px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🏢</div>
          <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px" }}>
            Real Estate Triage Agent
          </h1>
          <p style={{ color: "rgba(255,255,255,0.75)", marginTop: 6, fontSize: 15 }}>
            AI-powered message classification & response generation
          </p>
        </div>

        {/* Input Card */}
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.15)", marginBottom: 24 }}>
          <label style={{ display: "block", fontWeight: 700, color: "#374151", marginBottom: 8, fontSize: 14 }}>
            Customer Message
          </label>
          <textarea
            style={{
              width: "100%", border: "2px solid #e5e7eb", borderRadius: 10, padding: "12px 14px",
              fontSize: 14, lineHeight: 1.6, resize: "vertical", minHeight: 110,
              outline: "none", transition: "border-color 0.2s", color: "#111827",
              fontFamily: "inherit",
            }}
            onFocus={e => e.target.style.borderColor = "#6366f1"}
            onBlur={e => e.target.style.borderColor = "#e5e7eb"}
            placeholder="Paste or type a customer message here..."
            value={input}
            onChange={e => setInput(e.target.value)}
          />

          {/* Sample messages */}
          <div style={{ marginTop: 10 }}>
            <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6, fontWeight: 600 }}>TRY A SAMPLE:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Inquiry", "Complaint", "Emergency", "Cancellation"].map((label, i) => (
                <button key={label} onClick={() => setInput(SAMPLE_MESSAGES[i])}
                  style={{
                    fontSize: 11, padding: "4px 10px", borderRadius: 20,
                    border: "1px solid #d1d5db", background: "#f9fafb", cursor: "pointer",
                    color: "#6b7280", fontWeight: 600, transition: "all 0.15s",
                  }}
                  onMouseEnter={e => { e.target.style.background = "#ede9fe"; e.target.style.color = "#6366f1"; e.target.style.borderColor = "#c4b5fd"; }}
                  onMouseLeave={e => { e.target.style.background = "#f9fafb"; e.target.style.color = "#6b7280"; e.target.style.borderColor = "#d1d5db"; }}
                >
                  {INTENT_ICONS[label]} {label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading || !input.trim()}
            style={{
              marginTop: 16, width: "100%", padding: "13px 0", borderRadius: 10,
              background: loading || !input.trim() ? "#c4b5fd" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "#fff", fontWeight: 700, fontSize: 15, border: "none",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              transition: "all 0.2s", letterSpacing: "0.3px",
            }}
          >
            {loading ? "⏳ Analyzing..." : "🔎 Analyze Message"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 12, padding: 16, marginBottom: 24, color: "#991b1b", fontSize: 14 }}>
            <strong>⚠️ Error:</strong> {error}
            <br /><span style={{ color: "#b91c1c", fontSize: 12 }}>Make sure the backend is running at http://localhost:8000</span>
          </div>
        )}

        {/* Results */}
        {output && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Classification row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", letterSpacing: "1px", marginBottom: 8 }}>INTENT</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 28 }}>{INTENT_ICONS[output.intent] || "💬"}</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#1e1b4b" }}>{output.intent}</span>
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", letterSpacing: "1px", marginBottom: 8 }}>URGENCY</p>
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px",
                  borderRadius: 20, border: `2px solid ${urgencyStyle?.border}`,
                  background: urgencyStyle?.bg,
                }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: urgencyStyle?.border }} />
                  <span style={{ fontWeight: 800, fontSize: 18, color: urgencyStyle?.text }}>{output.urgency}</span>
                </div>
              </div>
            </div>

            {/* Entities */}
            <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", letterSpacing: "1px", marginBottom: 14 }}>EXTRACTED ENTITIES</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
                {Object.entries(output.entities || {}).map(([key, val]) => (
                  <div key={key} style={{ background: "#f9fafb", borderRadius: 8, padding: "10px 12px", border: "1px solid #f3f4f6" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: "0.8px", textTransform: "uppercase" }}>{key.replace("_", " ")}</p>
                    <p style={{ fontSize: 13, fontWeight: 600, color: val ? "#111827" : "#d1d5db", marginTop: 3 }}>
                      {typeof val==="object"
                       ? Object.entries(val).map(([k,v]) => `${k}: ${v}`).join(" | ")
                       : val || "—"}

                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Response */}
            <div style={{ background: "linear-gradient(135deg, #1e1b4b, #312e81)", borderRadius: 14, padding: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", letterSpacing: "1px", marginBottom: 12 }}>GENERATED RESPONSE</p>
              <p style={{ color: "#e0e7ff", fontSize: 15, lineHeight: 1.7 }}>{output.response}</p>
            </div>

            {/* Raw JSON toggle */}
            <details style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: "#6b7280", fontSize: 13 }}>📄 View Raw JSON</summary>
              <pre style={{ marginTop: 12, background: "#f8fafc", padding: 14, borderRadius: 8, fontSize: 12, overflow: "auto", color: "#334155", lineHeight: 1.6 }}>
                {JSON.stringify(output, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
