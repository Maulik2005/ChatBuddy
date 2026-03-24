import axios from "axios";
import "./chatbot.css";
import React, { useState, useRef, useEffect } from "react";

const FloatingChatBot = () => {
  const chatEndRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  // ✅ Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  // ✅ Send message
  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMsg = { sender: "user", text: message };
    setChat((prev) => [...prev, userMsg]);

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_SERVER_URL}/api/chatbot`,
        { message }
      );

      const botMsg = { sender: "bot", text: res.data.reply };
      setChat((prev) => [...prev, botMsg]);
    } catch (err) {
      console.log(err);
    }

    setMessage("");
  };

  // ✅ Open Chat
 const handleOpen = () => {
  setIsOpen(true);

  // ✅ Add welcome message only if chat is empty
  if (chat.length === 0) {
    setChat([
      {
        sender: "bot",
        text: "Hi 👋\nHow can I help you today?"
      }
    ]);
  }
};

  // ✅ Close Chat
  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* 💬 Floating Button */}
      {!isOpen && (
        <div className="chatbot-btn" onClick={handleOpen}>
          💬
        </div>
      )}

      {/* 💬 Chat Window */}
      {isOpen && (
        <div className="chatbot-container">

          {/* 🔼 Header */}
          <div className="chatbot-header">
            🤖 Chat Support
            <span
              className="chatbot-icon"
              onClick={handleClose}
            >
              ✖
            </span>
          </div>

          {/* 📩 Body */}
          <div className="chatbot-body">
            {chat.map((msg, i) => (
              <div
                key={i}
                className={
                  msg.sender === "user" ? "user-msg" : "bot-msg"
                }
              >
                {msg.text.split("\n").map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            ))}

            <div ref={chatEndRef}></div>
          </div>

          {/* ✏️ Footer */}
          <div className="chatbot-footer">
            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && sendMessage()
              }
            />
            <button onClick={sendMessage}>➤</button>
          </div>

        </div>
      )}
    </>
  );
};

export default FloatingChatBot;