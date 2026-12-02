
import { useState } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    { text: "Hello! How can I help you today?", sender: "ai" },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const userMessage = input.trim();

    if (!userMessage || loading) return;

    // Display the user's message
    setMessages((prev) => [
      ...prev,
      { text: userMessage, sender: "user" },
    ]);

    setInput("");
    setLoading(true);

    try {
      // Convert previous messages into Gemini conversation history
      const history = messages
        .filter((msg) => msg.sender !== "error")
        .map((msg) => ({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        }));

      // Send message to Flask backend
      const response = await fetch("https://cb1-hbrd.vercel.app/chat", {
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

      // Display AI response
      setMessages((prev) => [
        ...prev,
        { text: data.reply, sender: "ai" },
      ]);
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          text: "Sorry, I couldn't connect to the AI. Please try again.",
          sender: "error",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>AI Assistant</h1>
      <p className="subtitle">Ask anything. Get answers.</p>

      <div className="chat-window">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.sender}`}>
            {message.text}
          </div>
        ))}

        {loading && <div className="message ai">Thinking...</div>}
      </div>

      <div className="input-area">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={loading}
        />

        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? "..." : "↑"}
        </button>
      </div>
    </div>
  );
}

export default App;
