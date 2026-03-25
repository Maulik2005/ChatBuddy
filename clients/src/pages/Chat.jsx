import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Model from '../components/Model';
import { BsEmojiSmile } from "react-icons/bs";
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
import axios from "axios";

const ENDPOINT = process.env.REACT_APP_SERVER_URL;
const BOT_ID = "bot123";

let socket;

function Chat(props) {
  const dispatch = useDispatch();
  const { activeChat, notifications } = useSelector((state) => state.chats);
  const activeUser = useSelector((state) => state.activeUser);

  const selectedChatRef = useRef(null);
  const fileRef = useRef(null);
const chatContainerRef = useRef(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

 const typingTimeoutRef = useRef(null);

  // SOCKET INIT
  useEffect(() => {
    socket = io(ENDPOINT);

    socket.on("connected", () => setSocketConnected(true));

    socket.on("typing", (room) => {
      if (room === selectedChatRef.current) setIsTyping(true);
    });

    socket.on("stop typing", (room) => {
      if (room === selectedChatRef.current) setIsTyping(false);
    });

    return () => socket.disconnect();
  }, []);

  // USER SETUP
  useEffect(() => {
    if (activeUser) {
      socket.emit("setup", activeUser);
    }
  }, [activeUser]);

  // FETCH MESSAGES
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

      socket.emit("join room", activeChat._id);
      selectedChatRef.current = activeChat._id;
    };

    fetchMessagesFunc();
  }, [activeChat]);

 const handleMessageReceived = useCallback((newMessageReceived) => {

  const currentChatId = selectedChatRef.current;

  const incomingChatId =
    newMessageReceived.chatId?._id || newMessageReceived.chatId;

  if (currentChatId !== incomingChatId) {
    dispatch(setNotifications([newMessageReceived, ...notifications]));
  } else {
    setMessages((prev) => [...prev, newMessageReceived]);
  }

  dispatch(fetchChats());
}, [dispatch, notifications]);

  useEffect(() => {
    socket.on("message received", handleMessageReceived);

    return () => {
      socket.off("message received", handleMessageReceived);
    };
  }, [handleMessageReceived]);

  // SEND TEXT MESSAGE
  const sendTextMessage = async () => {
    if (!message) return;

    const messageToSend = message;
    setMessage("");
    socket.emit("stop typing", activeChat._id);
setTyping(false);
    const data = await sendMessage({
      chatId: activeChat._id,
      message: messageToSend
    });

    socket.emit("new message", data);
    dispatch(fetchChats());
  };

  // FILE UPLOAD 🔥
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const { data } = await axios.post(
        "http://localhost:8000/api/upload",
        formData
      );

     socket.emit("new message", {
  chatId: activeChat,
  sender: activeUser._id,
  fileUrl: data.fileUrl,
  fileType: data.fileType,
});

    } catch (error) {
      console.log(error);
    }
  };

  // AUTH CHECK
  useEffect(() => {
    const isValid = async () => {
      const data = await validUser();
      if (!data?.user) window.location.href = "/login";
    };
    isValid();
  }, []);
const scrollToBottom = () => {
  if (chatContainerRef.current) {
    chatContainerRef.current.scrollTop =
      chatContainerRef.current.scrollHeight;
  }
};
useEffect(() => {
  scrollToBottom();
}, [messages, isTyping]);
  if (loading) {
    return <div className={props.className}><Loading /></div>;
  }
  return (
    <div className={`${props.className} flex flex-col h-screen bg-white`}>

      {activeChat ? (
        <>
          {/* HEADER */}
          <div className='flex justify-between items-center px-5 py-3 border-b bg-white'>
            <h5 className='text-[17px] font-bold'>
              {getChatName(activeChat, activeUser)}
            </h5>
            <Model />
          </div>

          {/* MESSAGES */}
      <div
  ref={chatContainerRef}
  className='flex-1 overflow-y-auto p-4 bg-[#f0f2f5]'
>
            <MessageHistory
              messages={messages}
              setMessages={setMessages}
              socket={socket}
              activeUser={activeUser}
            
            />
            
 {isTyping && (
  <div className="ml-3">
    <Typing width="50" height="50" />
  </div>
)}

          </div>

          {/* INPUT */}
          <div className='p-4 bg-white border-t relative'>

            {showPicker && (
              <div className='absolute bottom-[100%] left-5 mb-2'>
                <Picker data={data} onEmojiSelect={(e) => setMessage(message + e.native)} />
              </div>
            )}

            <div className='flex items-center gap-3 border rounded-lg px-3 py-2'>

              <button onClick={() => setShowPicker(!showPicker)}>
                <BsEmojiSmile />
              </button>

              <button onClick={() => fileRef.current.click()}>
                📎
              </button>

              <input
                type="file"
                ref={fileRef}
                hidden
                onChange={handleFileUpload}
              />

              <input
                value={message}
               onChange={(e) => {
  setMessage(e.target.value);

  if (!socketConnected || !activeChat?._id) return;

  if (!typing) {
    setTyping(true);
    socket.emit("typing", activeChat._id);
  }
if (typingTimeoutRef.current) {
  clearTimeout(typingTimeoutRef.current);
}

typingTimeoutRef.current = setTimeout(() => {
  socket.emit("stop typing", activeChat._id);
  setTyping(false);
}, 2000);
}}
                className='flex-1 outline-none'
                placeholder="Enter message"
                onKeyDown={(e) => e.key === "Enter" && sendTextMessage()}
              />

              <button
                onClick={sendTextMessage}
                className='bg-green-600 text-white px-4 py-1 rounded'
              >
                Send
              </button>

            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          <h3>Welcome {activeUser.name}</h3>
        </div>
      )}

    </div>
  );
}

export default Chat;