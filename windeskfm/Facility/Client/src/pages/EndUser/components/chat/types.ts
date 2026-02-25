import { BaseMessage } from "@langchain/core/messages";
import { Thread } from "@sentry/react";
import { Dispatch, SetStateAction } from "react";
import { useThreads } from "./hooks/useThreads";
import { useUser } from "./hooks/useUser";

export declare namespace ChatTypes {
  interface User {
    id: number;
    name: string;
    image: string;
    status: string;
    messages: Message[];
    lastSeen: string;
  }

  interface Message {
    text: string;
    ownerId: number;
    createdAt: number;
  }

  interface ChatContextProps {
    users: User[];
    setUsers: Dispatch<SetStateAction<User[]>>;
    activeUser: User;
    setActiveUser: Dispatch<SetStateAction<User>>;
    getChatData: () => Promise<User[]>;
    changeActiveChat: (user: User) => void;
    sendMessage: (message: Message) => void;
  }
}
export type Source = {
  url: string;
  title: string;
};

export type Message = {
  id: string;
  createdAt?: Date;
  content: string;
  type: "system" | "human" | "ai" | "function";
  sources?: Source[];
  name?: string;
  function_call?: { name: string };
};

export type Feedback = {
  feedback_id: string;
  score: number;
  comment?: string;
};

export type ModelOptions =
  | "openai/gpt-4o-mini"
  | "anthropic/claude-3-haiku-20240307"
  | "groq/llama3-70b-8192"
  | "google_genai/gemini-pro";

export interface GraphData {
  messages: BaseMessage[];
  selectedModel: ModelOptions;
  setSelectedModel: Dispatch<SetStateAction<ModelOptions>>;
  setMessages: Dispatch<SetStateAction<BaseMessage[]>>;
  streamMessage: (params: GraphInput) => Promise<void>;
  switchSelectedThread: (thread: Thread) => Promise<void>;
}

export type UserDataContextType = ReturnType<typeof useUser>;

export type ThreadsDataContextType = ReturnType<typeof useThreads>;

export type GraphContentType = {
  graphData: GraphData;
  userData: UserDataContextType;
  threadsData: ThreadsDataContextType;
};
export interface GraphInput {
  messages?: Record<string, any>[];
}
