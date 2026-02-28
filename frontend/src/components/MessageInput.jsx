import { useState } from "react";

function MessageInput({ onSend, loading }) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input);
    setInput("");
  };

  return (
    <div
      style={{
        display: "flex",
        padding: "10px",
        borderTop: "1px solid #1e293b",
      }}
    >
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        placeholder="Type your travel plans..."
        style={{
          flex: 1,
          padding: "10px",
          borderRadius: "8px",
          border: "none",
          outline: "none",
        }}
      />
      <button
        onClick={handleSend}
        disabled={loading}
        style={{
          marginLeft: "10px",
          padding: "10px 16px",
          borderRadius: "8px",
          border: "none",
          background: "#2563eb",
          color: "white",
          cursor: "pointer",
        }}
      >
        {loading ? "..." : "Send"}
      </button>
    </div>
  );
}

export default MessageInput;