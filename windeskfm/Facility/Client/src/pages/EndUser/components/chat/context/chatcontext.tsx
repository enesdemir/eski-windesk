import { useCallback, useEffect, useState } from "react";
import { AIMessage, BaseMessage, HumanMessage } from "@langchain/core/messages";
import { useToast } from "../hooks/use-toast";
import { v4 as uuidv4 } from "uuid";

import { useThreads } from "../hooks/useThreads";
import { ChatTypes, ModelOptions } from "../types";
import { useRuns } from "../hooks/useRuns";
import { useUser } from "../hooks/useUser";
import { createClient } from "../utils";
import { Thread } from "@langchain/langgraph-sdk";
import React from "react";
import { RootState } from "@/app/store";
import { useSelector } from "react-redux";

export interface GraphInput {
  messages?: Record<string, any>[];
}

// const openai = new OpenAI({
//   dangerouslyAllowBrowser: true,

//   apiKey:
//     "REMOVED_OPENAI_KEY",
// });

export const ChatContext = React.createContext({} as ChatTypes.ChatContextProps);

interface ChatProviderProps {
  children: React.ReactNode;
}

export default function ChatProvider(props: ChatProviderProps) {
  const [users, setUsers] = useState<ChatTypes.User[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeUser, setActiveUser] = useState<ChatTypes.User>(() => {
    const storedUser = sessionStorage.getItem("activeUser");
    return storedUser
      ? JSON.parse(storedUser)
      : {
          id: 1,
          name: "WindeskAI",
          image: "/images/windeskfmlogo.png",
          status: "active",
          messages: [],
          lastSeen: "2d",
        };
  });

  useEffect(() => {
    sessionStorage.setItem("activeUser", JSON.stringify(activeUser));
  }, [activeUser]);

  const getChatData = useCallback(() => {
    return fetch("/demo/data/chat.json", {
      headers: { "Cache-Control": "no-cache" },
    })
      .then((res) => res.json())
      .then((d) => d.data);
  }, []);

  const changeActiveChat = (user: ChatTypes.User) => {
    setActiveUser(user);
    sessionStorage.setItem("activeUser", JSON.stringify(user));
  };

  const sendMessage = (message: ChatTypes.Message) => {
    const _users = [...users];
    _users.map((user) => (user.id === activeUser.id ? user.messages.push(message) : null));
    const allMessages = [...activeUser.messages, message];
    setUsers(_users);

    answerAi(message.text, allMessages);
    sessionStorage.setItem(
      "activeUser",
      JSON.stringify({
        ...activeUser,
        messages: allMessages,
      }),
    );
  };

  const answerAi = async (message: string, _allMessages: any) => {
    const payload = [
      ..._allMessages.map((item: any) => ({
        role: item.ownerId === 1 ? "assistant" : "user",
        content: item.text,
      })),
    ];

    let allMessages = [
      ..._allMessages,
      {
        text: "Loading...",
        ownerId: 1,
        createdAt: new Date().getTime(),
      },
    ];
    setActiveUser((prevState) => ({
      ...prevState,
      messages: allMessages,
    }));

    const answerText = await streamMessage({
      messages: [
        {
          role: "user",
          content: message,
        },
      ],
    });
    console.log("Answer: ", answerText);
    allMessages = [
      ..._allMessages,
      {
        text: answerText.content || "",
        ownerId: 1,
        createdAt: new Date().getTime(),
      },
    ];

    setActiveUser((prevState) => ({
      ...prevState,
      messages: allMessages,
    }));
  };
  const { userId } = useUser();
  const {
    isUserThreadsLoading,
    userThreads,
    setUserThreads,
    getThreadById,
    getUserThreads,
    createThread,
    searchOrCreateThread,
    threadId,
    setThreadId,
    deleteThread,
  } = useThreads(userId);
  const { toast } = useToast();
  const { shareRun } = useRuns();
  const [messages, setMessages] = useState<BaseMessage[]>([]);
  const [selectedModel, setSelectedModel] = useState<ModelOptions>("openai/gpt-4o-mini");
  const workSpaceId = useSelector((state: RootState) => state.defaultWorkSpace.items.id);
  const user = useSelector((state: RootState) => state.auth.auth);
  const genTrId = async () => {
    const tId = uuidv4();
    const newThread = await createThread(tId);
    setThreadId(newThread?.thread_id || uuidv4());
  };
  useEffect(() => {
    genTrId();
  }, []);
  const streamMessage = async (params: GraphInput): Promise<any> => {
    if (!threadId) {
      toast({
        title: "Error",
        description: "Thread ID not found",
      });
      return;
    }

    const client = createClient();

    const input = {
      messages: params.messages?.filter((msg) => {
        if (msg.role !== "ai") {
          return true;
        }
        const aiMsg = msg as AIMessage;
        // Filter our artifact ui tool calls from going to the server.
        if (aiMsg.tool_calls && aiMsg.tool_calls.some((tc) => tc.name === "artifact_ui")) {
          return false;
        }
        return true;
      }),
    };

    const res = (await client.runs.wait(threadId, "fe096781-5601-53d2-b2f6-0d3403f7e9ca", {
      input,
      config: {
        configurable: {
          variables: {
            usersName: user.firstName + " " + user.lastName,
            usersId: user.id,
            userHeaders: {
              Authorization: "Bearer " + user.token,
              realm: "Bearer " + user.realm,
              workSpaceId: workSpaceId,
            },
          },
        },
      },
    })) as any;
    return res?.messages[res?.messages.length - 1];
  };

  const value = {
    users,
    setUsers,
    activeUser,
    setActiveUser,
    getChatData,
    changeActiveChat,
    sendMessage,
    loading,
  };

  return <ChatContext.Provider value={value}>{props.children}</ChatContext.Provider>;
}
