import { useState, useRef, useEffect } from "react";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";

function ChatWindow({ user }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // 🔥 Create profile automatically when user loads
  useEffect(() => {
    const createProfile = async () => {
      if (!user?.uid) return;

      try {
        await fetch("http://127.0.0.1:5000/create-profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            uid: user.uid,
            email: user.email,
            firstName: user.displayName?.split(" ")[0] || "",
            lastName: user.displayName?.split(" ")[1] || ""
          })
        });
      } catch (err) {
        console.error("Profile creation failed:", err);
      }
    };

    createProfile();
  }, [user]);

  useEffect(() => {
  const loadHistory = async () => {
    if (!user?.uid) return;

    try {
      const res = await fetch(
        `http://127.0.0.1:5000/chat-history/${user.uid}`
      );

      const data = await res.json();

      if (data.messages && Array.isArray(data.messages)) {
        setMessages(
          data.messages.map((msg) => ({
            role: msg.role,
            content: msg.content
          }))
        );
      }

    } catch (err) {
      console.error("Failed to load chat history:", err);
    }
  };

  loadHistory();
}, [user]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const sendMessage = async (text) => {
    if (!text?.trim()) return;
    if (!user?.uid) {
      console.error("UID missing.");
      return;
    }

    const userMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          uid: user.uid
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.reply || "Server error");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "No response" }
      ]);

    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error connecting to AI." }
      ]);
    }

    setLoading(false);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div
      style={{
        height: "100vh",
        background: "#0f172a",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "600px",
          height: "90vh",
          background: "#0b1220",
          borderLeft: "1px solid #1e293b",
          borderRight: "1px solid #1e293b",
          borderRadius: "20px",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px",
            borderBottom: "1px solid #334155",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "white",
          }}
        >
          <div style={{ fontWeight: "bold", fontSize: "18px" }}>
            TourAI ✈️
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={
                user?.photoURL ||
                `https://ui-avatars.com/api/?name=${user?.email}`
              }
              alt="profile"
              referrerPolicy="no-referrer"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <button
              onClick={handleLogout}
              style={{
                background: "transparent",
                border: "none",
                color: "#f87171",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            padding: "20px",
            overflowY: "auto",
            background: "#0f172a",
            borderRadius: "0 0 20px 20px",
          }}
        >
          {messages.map((msg, index) => (
            <MessageBubble key={index} message={msg} />
          ))}

          {loading && (
            <div style={{ color: "#94a3b8" }}>AI is thinking...</div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div
          style={{
            padding: "15px",
            borderTop: "1px solid #334155",
            background: "#1e293b",
          }}
        >
          <MessageInput onSend={sendMessage} loading={loading} />
        </div>
      </div>
    </div>
  );
}

export default ChatWindow;