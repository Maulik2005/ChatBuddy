import React, { useState } from 'react';
import ScrollableFeed from "react-scrollable-feed";
import { isSameSender, isSameSenderMargin, isSameUser, isLastMessage } from '../utils/logics';
import { Tooltip } from "@chakra-ui/tooltip";
import { Avatar } from "@chakra-ui/avatar";
import "../pages/home.css";

function MessageHistory({ messages, setMessages, socket, activeUser }) {
  const [hoveredMsg, setHoveredMsg] = useState(null);

  const handleReaction = (messageId, emoji) => {
    const userId = activeUser._id;
    
    // 🔥 OPTIMISTIC UPDATE
    setMessages(prev => prev.map(msg => {
      if (msg._id !== messageId) return msg;

      const existingReaction = msg.reactions?.find(r => r.user === userId);
      
      let newReactions;
      if (existingReaction) {
        if (existingReaction.emoji === emoji) {
          // Toggle off: remove if clicking the same emoji
          newReactions = msg.reactions.filter(r => r.user !== userId);
        } else {
          // Update: change to new emoji
          newReactions = msg.reactions.map(r => 
            r.user === userId ? { ...r, emoji } : r
          );
        }
      } else {
        // Add new reaction
        newReactions = [...(msg.reactions || []), { user: userId, emoji }];
      }

      return { ...msg, reactions: newReactions };
    }));

    // Send to backend
    socket.emit("react message", {
      messageId,
      emoji,
      userId: userId,
    });
  };

  return (
    <ScrollableFeed className='scrollbar-hide'>
      {messages?.map((m, i) => {
        // Group reactions for display (e.g., ❤️ 2, 👍 1)
        const grouped = {};
        m.reactions?.forEach((r) => {
          grouped[r.emoji] = (grouped[r.emoji] || 0) + 1;
        });

        const isOwn = m.sender._id === activeUser._id;

        return (
          <div
            key={m._id}
            className={`flex items-start gap-x-[6px] mb-1 ${isOwn ? 'flex-row-reverse' : ''}`}
            style={{ marginTop: isSameUser(messages, m, i, activeUser._id) ? 12 : 0 }}
            onMouseEnter={() => setHoveredMsg(m._id)}
            onMouseLeave={() => setHoveredMsg(null)}
          >
            {/* AVATAR LOGIC */}
            {(isSameSender(messages, m, i, activeUser._id) ||
              isLastMessage(messages, i, activeUser._id)) && (
                <Tooltip label={m.sender?.name} placement="bottom-start" hasArrow>
                  <Avatar
                    style={{ width: "32px", height: "32px" }}
                    mr={1}
                    cursor="pointer"
                    name={m.sender?.name}
                    src={m.sender?.profilePic}
                    borderRadius="25px"
                  />
                </Tooltip>
              )}

            <div className={`relative flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
              
              {/* 💬 MESSAGE BUBBLE */}
             <span
  className='tracking-wider text-[15px] font-medium shadow-sm transition-all'
  style={{
    backgroundColor: m.fileUrl
      ? "transparent"
      : (isOwn ? "#268d61" : "#f0f0f0"),

    marginLeft: isSameSenderMargin(messages, m, i, activeUser._id),
    marginTop: isSameUser(messages, m, i, activeUser._id) ? 3 : 10,

    borderRadius: isOwn ? "15px 15px 0px 15px" : "15px 15px 15px 0",

    padding: m.fileUrl ? "0px" : "8px 16px",

    maxWidth: "400px",
    color: m.fileUrl ? "#000" : (isOwn ? "#fff" : "#333")
  }}
>
                {m.fileUrl ? (
  m.fileType?.startsWith("image") ? (
    <img
      src={m.fileUrl}
      alt="file"
      style={{
        width: "180px",
        borderRadius: "10px",
        cursor: "pointer",
      }}
      onClick={() => window.open(m.fileUrl)}
    />
  ) : (
    <a
      href={m.fileUrl}
      target="_blank"
      rel="noreferrer"
      className="text-blue-500 underline"
    >
      📄 Download File
    </a>
  )
) : (
  m.message
)}
              </span>

              {/* 🔥 REACTION BADGES */}
              {m.reactions?.length > 0 && (
                <div className="flex gap-1 mt-1 flex-wrap">
                  {Object.entries(grouped).map(([emoji, count]) => {
                    // Check if current user reacted with this specific emoji
                    const userReacted = m.reactions.some(
                        r => r.user === activeUser._id && r.emoji === emoji
                    );

                    return (
                      <span
                        key={emoji}
                        onClick={() => handleReaction(m._id, emoji)}
                        className={`px-2 py-[1px] rounded-full text-xs cursor-pointer select-none border transition-colors
                          ${userReacted 
                            ? 'bg-blue-100 border-blue-300 text-blue-700' 
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'
                          }`}
                      >
                        {emoji} {count > 1 ? count : ''}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* 🔥 HOVER REACTION PICKER */}
              {hoveredMsg === m._id && (
                <div 
                  className={`absolute -top-10 z-10 flex gap-2 bg-white px-3 py-1 rounded-full shadow-xl border border-gray-100 animate-in fade-in slide-in-from-bottom-1 duration-200
                  ${isOwn ? 'right-0' : 'left-0'}`}
                >
                  {["👍", "❤️", "😂", "😮", "😢"].map((emoji) => (
                    <span 
                      key={emoji}
                      className="hover:scale-135 transition-transform cursor-pointer text-lg"
                      onClick={() => handleReaction(m._id, emoji)}
                    >
                      {emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </ScrollableFeed>
  );
}

export default MessageHistory;