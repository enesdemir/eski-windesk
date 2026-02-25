# Per-Tab Socket Connection

This implementation provides socket connections that are unique per browser tab, allowing multiple tabs to have independent socket connections.

## How it works

### Client Side

1. **SocketController Class**: Now creates instances instead of being static
   - Each tab gets its own `SocketController` instance
   - Each instance has a unique `tabId` that's generated when created
   - The `tabId` is sent to the server during connection

2. **SocketProvider**: Updated to create and manage individual socket instances
   - Creates a new `SocketController` instance per tab
   - Manages the connection lifecycle for each tab
   - Provides the socket instance through React context

### Server Side

1. **Events Gateway**: Updated to handle multiple connections per user
   - Stores multiple socket connections per user ID
   - Maintains a mapping between sockets and users
   - Includes tab ID in logging for better debugging

## Usage

### Basic Usage in Components

```typescript
import { useSocket } from '@/socket/socket.provider';

function MyComponent() {
  const { socketController, connected } = useSocket();

  useEffect(() => {
    if (connected && socketController) {
      // Listen for events
      socketController.socket?.on('my-event', (data) => {
        console.log('Received event:', data);
      });

      // Join a channel specific to this tab
      socketController.joinChannel('my-channel');

      return () => {
        socketController.socket?.off('my-event');
        socketController.leaveChannel('my-channel');
      };
    }
  }, [connected, socketController]);

  return <div>My Component</div>;
}
```

### Using with Event Listeners

```typescript
import { useSocketListener } from '@/socket/useSocketListener';

function MyComponent() {
  // This automatically subscribes/unsubscribes when component mounts/unmounts
  useSocketListener('notification', (data) => {
    console.log('Received notification:', data);
  });

  return <div>My Component</div>;
}
```

## Benefits

1. **Independent Sessions**: Each tab has its own socket connection with independent state
2. **Better Resource Management**: Connections are properly cleaned up when tabs are closed
3. **Improved Debugging**: Server logs include tab IDs for easier troubleshooting
4. **Channel Management**: Each tab can join/leave channels independently
5. **Event Isolation**: Events can be targeted to specific tabs if needed

## Migration Notes

- Change `SocketController.connect()` to `socketController.connect()` (instance method)
- Change `SocketController.socket` to `socketController.socket` 
- Update context usage from `SocketController` to `socketController`
- Use the new `joinChannel()` and `leaveChannel()` convenience methods instead of direct socket.emit calls

## Technical Details

- Each tab generates a unique ID using timestamp + random string
- Server maintains a `Map<userId, Set<Socket>>` to handle multiple connections per user
- Events emitted to a user ID are sent to all of that user's active tabs
- Socket authentication still uses JWT tokens
- Tab ID is passed in the `auth.tabId` field during connection