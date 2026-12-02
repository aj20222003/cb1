
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://cb1-hbrd.vercel.app";

function App() {
  const [messages, setMessages] = useState([
    { text: "Hello! How can I help you today?", sender: "ai" },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Statistics dashboard state
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState({
    total_questions: 0,
    gemini_api_calls: 0,
    cached_answers: 0,
  });
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");

  // Fetch statistics when dashboard is opened.
  // Refresh automatically every 5 seconds.
  useEffect(() => {
    if (!showStats) return;

    let active = true;

    const fetchStats = async () => {
      try {
        setStatsLoading(true);

        const response = await fetch(`${API_URL}/stats`);

        if (!response.ok) {
          throw new Error("Unable to fetch statistics");
        }

        const data = await response.json();

        if (active) {
          setStats(data);
          setStatsError("");
        }
      } catch (error) {
        if (active) {
          setStatsError(error.message);
        }
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };

    fetchStats();

    const interval = setInterval(fetchStats, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [showStats]);

  const sendMessage = async () => {
    const userMessage = input.trim();

    if (!userMessage || loading) return;

    setMessages((prev) => [
      ...prev,
      { text: userMessage, sender: "user" },
    ]);

    setInput("");
    setLoading(true);

    try {
      const history = messages
        .filter((msg) => msg.sender !== "error")
        .map((msg) => ({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        }));

      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          history: history,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setMessages((prev) => [
        ...prev,
        { text: data.reply, sender: "ai" },
      ]);
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          text: error.message || "Sorry, something went wrong. Please try again.",
          sender: "ai",
        },
      ]);

    } finally {
      setLoading(false);
    }
  };

  const cacheHitRate =
    stats.total_questions > 0
      ? (
        (stats.cached_answers / stats.total_questions) *
        100
      ).toFixed(1)
      : "0.0";

  return (
    <div className="app">
      <div className="app-header">
        <div>
          <h1>AI Assistant</h1>
          <p className="subtitle">DPM-101 Course Helpdesk Chatbot . Get answers.</p>
        </div>

        <button
          className="stats-toggle"
          onClick={() => setShowStats(!showStats)}
        >
          {showStats ? "Back to Chat" : "Chat Stats"}
        </button>
      </div>

      {showStats ? (
        <div className="stats-dashboard">
          <h2>Usage Statistics of </h2>
          <p className="stats-subtitle">
            Live chatbot performance data
          </p>

          {statsLoading && <p>Updating statistics...</p>}

          {statsError && (
            <p className="stats-error">{statsError}</p>
          )}

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Questions</h3>
              <p>{stats.total_questions}</p>
            </div>

            <div className="stat-card">
              <h3>Gemini API Calls</h3>
              <p>{stats.gemini_api_calls}</p>
            </div>

            <div className="stat-card">
              <h3>Cached Answers</h3>
              <p>{stats.cached_answers}</p>
            </div>

            <div className="stat-card">
              <h3>Cache Hit Rate</h3>
              <p>{cacheHitRate}%</p>
            </div>
          </div>

          <p className="refresh-note">
            Statistics refresh automatically every 5 seconds.
          </p>
        </div>
      ) : (
        <>
          <div className="chat-window">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`message ${message.sender}`}
              >
                {message.text}
              </div>
            ))}

            {loading && (
              <div className="message ai">Thinking...</div>
            )}
          </div>

          <div className="input-area">
            <input
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && sendMessage()
              }
              disabled={loading}
            />

            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
            >
              {loading ? "..." : "↑"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
