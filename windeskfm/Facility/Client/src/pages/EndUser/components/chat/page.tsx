import React, { useContext, useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { classNames } from "primereact/utils";
import { ChatContext } from "./context/chatcontext";
import type { ChatTypes } from "./types";

interface ChatBoxProps {
  user: ChatTypes.User;
}

const ChatBox = (props: ChatBoxProps) => {
  const [textContent, setTextContent] = useState("");
  const { sendMessage, users, loading } = useContext(ChatContext);
  const chatWindow = useRef<HTMLDivElement>(null);
  const user = props.user;
  const defaultUserId = 123;

  const _sendMessage = async () => {
    if (textContent == "" || textContent === " ") {
      return;
    } else {
      let message = {
        text: textContent,
        ownerId: 123,
        createdAt: new Date().getTime(),
      };

      sendMessage(message);
      setTextContent("");
    }
  };

  const handleInputTextKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") _sendMessage();
  };

  const parseDate = (timestamp: number) => {
    return new Date(timestamp).toTimeString().split(":").slice(0, 2).join(":");
  };

  useEffect(() => {
    if (chatWindow.current) {
      chatWindow.current.addEventListener("DOMNodeInserted", (event) => {
        const target = event.currentTarget as HTMLDivElement | null;
        if (target) {
          target.scroll({ top: target.scrollHeight });
        }
      });
    }
  }, [users]);

  useEffect(() => {
    if (chatWindow.current) {
      chatWindow.current.scrollTo({ top: chatWindow.current.scrollHeight, behavior: "smooth" });
    }
  }, [props.user.messages]);

  return (
    <React.Fragment>
      <div className="flex flex-column h-full">
        <div className="flex align-items-center border-bottom-1 surface-border p-2 lg:p-2">
          <div className="relative flex align-items-center mr-3">
            <img src={`${props.user.image}`} alt={props.user.name} className="w-4rem h-4rem border-circle shadow-4" />
            <span
              className={classNames("w-1rem h-1rem border-circle border-2 surface-border absolute bottom-0 right-0", {
                "bg-green-400": props.user.status === "active",
                "bg-red-400": props.user.status === "busy",
                "bg-yellow-400": props.user.status === "away",
              })}
            ></span>
          </div>
          <div className="mr-2">
            <span className="text-900 font-semibold block">{props.user.name}</span>
          </div>
          {/* <div className="flex align-items-center ml-auto">
                        <Button type="button" icon="pi pi-ellipsis-v" rounded outlined severity="secondary"></Button>
                    </div> */}
        </div>
        <div ref={chatWindow} className="p-3 md:px-4 lg:px-6 lg:py-4 mt-2 overflow-y-auto" style={{ height: "100%" }}>
          {props.user.messages.map((message, i) => {
            return (
              <div key={i}>
                {message.ownerId === defaultUserId ? (
                  <div className="grid grid-nogutter mb-4">
                    <div className="col mt-3 text-right">
                      <span
                        className="inline-block text-left font-medium border-1 surface-border bg-primary-100 text-primary-900 p-3 white-space-normal border-round"
                        style={{ wordBreak: "break-word", maxWidth: "80%" }}
                      >
                        {message.text}
                      </span>
                      <p className="text-700 mt-3">{parseDate(message.createdAt)}</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-nogutter mb-4">
                    <div className="mr-3 mt-1">
                      <img src={`${user.image}`} alt={user.name} className="w-3rem h-3rem border-circle shadow-4" />
                    </div>
                    <div className="col mt-3">
                      <p className="text-900 font-semibold mb-3">{user.name}</p>
                      <span
                        className="text-700 inline-block font-medium border-1 surface-border p-3 white-space-normal border-round"
                        style={{ wordBreak: "break-word", maxWidth: "80%" }}
                      >
                        {message.text}
                      </span>
                      <p className="text-700 mt-3">{parseDate(message.createdAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="p-3 md:p-3 lg:p-3 flex flex-column sm:flex-row align-items-center mt-auto border-top-1 surface-border gap-3">
          <InputText
            id="message"
            type="text"
            placeholder="Type a message"
            className="flex-1 w-full sm:w-auto border-round"
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            onKeyDown={handleInputTextKeyDown}
          />
          <div className="flex w-full sm:w-auto gap-3">
            <Button disabled={loading} label="Send" icon="pi pi-send" className="w-full sm:w-auto" onClick={() => _sendMessage()}></Button>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

const Chat = () => {
  const { activeUser } = useContext(ChatContext);
  return (
    <div className="flex flex-column md:flex-row gap-5" style={{ height: "100%" }}>
      <div className="flex-1 card p-0">
        <ChatBox user={activeUser}></ChatBox>
      </div>
    </div>
  );
};

export default Chat;
