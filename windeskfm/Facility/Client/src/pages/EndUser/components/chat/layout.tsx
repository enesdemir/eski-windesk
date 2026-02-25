import { ChatProvider } from './context/chatcontext';

interface ChatLayoutProps {
    children: React.ReactNode;
}

export default function ChatLayout({ children }: ChatLayoutProps) {

    return <ChatProvider>{children}</ChatProvider>
}
