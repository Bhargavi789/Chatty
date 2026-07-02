import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [joined, setJoined] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => socket.off("receive_message");
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinChat = () => {
    if (name.trim() !== "") {
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message.trim() === "") return;

    const msg = {
      name,
      message,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    socket.emit("send_message", msg);

    setMessage("");
  };

  return (
    <div className="container">

      <h1 className="title">💬 Chatty</h1>
      <p className="online">🟢 Online</p>

      {!joined ? (
        <div className="join">
          <input
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button onClick={joinChat}>Join Chat</button>
        </div>
      ) : (
        <>
          <div className="chat-box">

            {messages.map((msg, index) => {

              const isMe = msg.name === name;

              return (

                <div
                  key={index}
                  className={isMe ? "message-row me" : "message-row other"}
                >

                  {!isMe && (
                    <div className="avatar">
                      {msg.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className={isMe ? "bubble meBubble" : "bubble otherBubble"}>
                    <div className="username">{msg.name}</div>

                    <div>{msg.message}</div>

                    <div className="time">{msg.time}</div>
                  </div>

                  {isMe && (
                    <div className="avatar mine">
                      {msg.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                </div>

              );

            })}

            <div ref={chatEndRef}></div>

          </div>

          <div className="input-area">

            <input
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />

            <button onClick={sendMessage}>➤</button>

          </div>

        </>
      )}

    </div>
  );
}

export default App;