import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Model from '../components/Model';
import { BsEmojiSmile, BsFillEmojiSmileFill } from "react-icons/bs";
import { fetchMessages, sendMessage } from '../apis/messages';
import MessageHistory from '../components/MessageHistory';
import io from "socket.io-client";
import "./home.css";
import { fetchChats, setNotifications } from '../redux/chatsSlice';
import Loading from '../components/ui/Loading';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { getChatName } from '../utils/logics';
import Typing from '../components/ui/Typing';
import { validUser } from '../apis/auth';

const ENDPOINT = process.env.REACT_APP_SERVER_URL;
const BOT_ID = "bot123"; // 🤖 BOT ID

let socket;

function Chat(props) {
  const selectedChatRef = useRef(null);
  const { activeChat, notifications } = useSelector((state) => state.chats);
  const dispatch = useDispatch();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const activeUser = useSelector((state) => state.activeUser);
// ADD THIS AT TOP (outside component)
let typingTimeout;

useEffect(() => {
  socket = io(ENDPOINT);

  socket.on("connected", () => setSocketConnected(true));

  // ✅ FIXED LISTENER
  socket.on("typing", (room) => {
    if (room === selectedChatRef.current) {
      setIsTyping(true);
    }
  });

  socket.on("stop typing", (room) => {
    if (room === selectedChatRef.current) {
      setIsTyping(false);
    }
  });

  return () => socket.disconnect();
}, []);
  // 🚀 SEND MESSAGE (UPDATED WITH BOT LOGIC)
  const keyDownFunction = async (e) => {
    if ((e.key === "Enter" || e.type === "click") && message) {

      const messageToSend = message;
      setMessage("");
      socket.emit("stop typing", activeChat._id);

      // 🤖 BOT CHAT
      if (activeChat._id === BOT_ID) {

        const tempMsg = {
          _id: Date.now(),
          sender: { _id: activeUser._id },
          message: messageToSend,
        };

        setMessages((prev) => [...prev, tempMsg]);

        setIsTyping(true); // show bot typing

        socket.emit("sendMessage", {
          sender: activeUser._id,
          receiver: BOT_ID,
          message: messageToSend,
        });

      } else {
        // 👤 NORMAL USER CHAT
        const data = await sendMessage({
          chatId: activeChat._id,
          message: messageToSend
        });

        socket.emit("new message", data);
        setMessages((prev) => [...prev, data]);
        dispatch(fetchChats());
      }
    }
  };

  // 🔌 SOCKET INIT
  useEffect(() => {
    socket = io(ENDPOINT);

    socket.on("typing", () => setIsTyping(true));
    socket.on("stop typing", () => setIsTyping(false));

    return () => {
      socket.disconnect();
    };
  }, []);

  // 👤 SETUP USER
  useEffect(() => {
    if (activeUser) {
      socket.emit("setup", activeUser);
      socket.on("connected", () => setSocketConnected(true));
    }
  }, [activeUser]);

  // 📥 FETCH MESSAGES
 useEffect(() => {
  const fetchMessagesFunc = async () => {
    if (!activeChat) return;

    if (activeChat._id !== BOT_ID) {
      setLoading(true);
      const data = await fetchMessages(activeChat._id);
      setMessages(data);
      setLoading(false);
    } else {
      setMessages([]);
    }

    // ✅ ALWAYS JOIN ROOM (BOT + USER)
    socket.emit("join room", activeChat._id);
  };

  fetchMessagesFunc();
  selectedChatRef.current = activeChat?._id;

}, [activeChat]);

  // 📩 NORMAL MESSAGE RECEIVE
  const handleMessageReceived = useCallback((newMessageReceived) => {
    if (newMessageReceived.sender._id === activeUser._id) return;

    const currentChatId = selectedChatRef.current;

    if (currentChatId !== newMessageReceived.chatId._id) {
      if (!notifications.some(n => n._id === newMessageReceived._id)) {
        dispatch(setNotifications([newMessageReceived, ...notifications]));
      }
    } else {
      setMessages((prev) => {
        if (prev.find(m => m._id === newMessageReceived._id)) return prev;
        return [...prev, newMessageReceived];
      });
    }

    dispatch(fetchChats());
  }, [dispatch, notifications, activeUser._id]);

  // 🤖 BOT MESSAGE RECEIVE (NEW)
  useEffect(() => {
    socket.on("receiveMessage", (msg) => {

      if (msg.sender === BOT_ID) {
        const botMsg = {
          _id: Date.now(),
          sender: { _id: BOT_ID },
          message: msg.message,
        };

        setIsTyping(false);
        setMessages((prev) => [...prev, botMsg]);
      }
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, []);

  // ❤️ REACTION HANDLER
  const handleReactionReceived = useCallback((updatedMessage) => {
    if (selectedChatRef.current === updatedMessage.chatId._id) {
      setMessages(prev =>
        prev.map(msg => msg._id === updatedMessage._id ? updatedMessage : msg)
      );
    }
  }, []);

  useEffect(() => {
    socket.on("message received", handleMessageReceived);
    socket.on("reaction received", handleReactionReceived);

    return () => {
      socket.off("message received", handleMessageReceived);
      socket.off("reaction received", handleReactionReceived);
    };
  }, [handleMessageReceived, handleReactionReceived]);

  // 🔐 AUTH CHECK
  useEffect(() => {
    const isValid = async () => {
      const data = await validUser();
      if (!data?.user) window.location.href = "/login";
    };
    isValid();
  }, []);

  if (loading) {
    return <div className={props.className}><Loading /></div>;
  }

  return (
    <div className={`${props.className} flex flex-col h-screen bg-white relative`}>
      {activeChat ? (
        <>
          {/* HEADER */}
          <div className='flex justify-between items-center px-5 py-3 border-b w-full bg-white z-10'>
            <div className='flex flex-col items-start'>
              <h5 className='text-[17px] text-[#2b2e33] font-bold tracking-wide'>
                {activeChat._id === BOT_ID ? "ChatBot 🤖" : getChatName(activeChat, activeUser)}
              </h5>
            </div>
            <Model />
          </div>

          {/* MESSAGES */}
          <div className='flex-1 overflow-y-auto p-4 scrollbar-hide bg-[#f0f2f5]'>
            <MessageHistory
              typing={isTyping}
              messages={messages}
              setMessages={setMessages}
              socket={socket}
              activeUser={activeUser}
            />
{isTyping && (
              <div className='ml-7'>
                <Typing width="60" height="60" />
              </div>
            )}
          </div>

          {/* INPUT */}
          <div className='p-4 bg-white border-t relative'>
            {showPicker && (
              <div className='absolute bottom-[100%] left-5 mb-2 z-20'>
                <Picker data={data} onEmojiSelect={(e) => setMessage(message + e.native)} />
              </div>
            )}

            <div className='flex flex-col border border-[#aabac8] rounded-[10px] overflow-hidden'>
              <form
                className='px-4 py-3 bg-[#f8f9fa]'
                onKeyDown={(e) => keyDownFunction(e)}
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  value={message}
                 onChange={(e) => {
  setMessage(e.target.value);

  if (!socketConnected || !activeChat?._id) return;

  if (!typing) {
    setTyping(true);
    socket.emit("typing", activeChat._id);
  }

  if (typingTimeout) clearTimeout(typingTimeout);

  typingTimeout = setTimeout(() => {
    socket.emit("stop typing", activeChat._id);
    setTyping(false);
  }, 3000);
}}
                  className='focus:outline-0 w-full bg-transparent'
                  type="text"
                  placeholder="Enter message"
                />
              </form>

              <div className='flex justify-between items-center px-4 py-2 bg-[#f8f9fa] border-t'>
                <div className='cursor-pointer' onClick={() => setShowPicker(!showPicker)}>
                  {showPicker ? <BsFillEmojiSmileFill className='text-[#ffb02e] w-5 h-5' /> : <BsEmojiSmile className='w-5 h-5' />}
                </div>
                <button
                  onClick={(e) => keyDownFunction(e)}
                  className='bg-white border border-[#d4d4d4] text-[14px] px-4 py-1 text-[#9e9e9e] font-medium rounded-[7px] hover:bg-gray-50'
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full">
          <img className='w-[60px] h-[60px] rounded-full mb-4' alt="Profile" src={activeUser.profilePic} />
          <h3 className='text-[#111b21] text-[20px] font-medium'>
            Welcome <span className='text-[#166e48] font-bold'>{activeUser.name}</span>
          </h3>
        </div>
      )}
    </div>
  );
}

export default Chat;