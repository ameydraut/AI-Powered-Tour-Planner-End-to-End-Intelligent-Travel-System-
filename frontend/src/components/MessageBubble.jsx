function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "14px",
      }}
    >
      <div
        style={{
          background: isUser ? "#2563eb" : "#1e293b",
          color: "#ffffff",
          padding: "14px 18px",
          borderRadius: "16px",
          maxWidth: "75%",
          fontSize: "14px",
          lineHeight: "1.6",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          whiteSpace: "pre-wrap",   // 🔥 THIS FIXES YOUR FORMAT ISSUE
          wordBreak: "break-word"
        }}
      >
        {message.content}
      </div>
    </div>
  );
}

export default MessageBubble;