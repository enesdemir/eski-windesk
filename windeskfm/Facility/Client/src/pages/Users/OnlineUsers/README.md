# Online Users Table Component

This component displays a table of currently online users connected to the system via WebSocket connections.

## Features

- **Real-time Online Users**: Shows users currently connected to the system
- **User Information**: Displays username, first name, last name for each online user
- **Connection Details**: Shows connection time, tab ID, socket ID, and connection status
- **Connection Count**: Displays how many active connections each user has
- **Auto-refresh**: Automatically refreshes data every 30 seconds
- **Manual Refresh**: Button to manually refresh the data
- **Filtering**: Built-in column filtering capabilities
- **Sorting**: Sortable columns for better data organization

## Data Source

The component fetches data from two sources:

1. **Socket Controller API**: `VITE_API_NOTIFICATION + 'socket-controller/online-users'`
   - Returns online user IDs, socket information, and connection counts
   
2. **GraphQL User API**: Fetches user details using `referenceId_IN` for the online user IDs
   - Enriches the socket data with user information (username, firstName, lastName)

## API Response Structure

The socket controller returns data in this format:

```typescript
{
  "onlineUsers": ["838b83b0-ba20-4025-be56-d6a7a8410c60"],
  "socketToUserInfo": [
    {
      "socketId": "SSzBH46q1eUqw-FzAAAD",
      "userId": "838b83b0-ba20-4025-be56-d6a7a8410c60",
      "tabId": "tab_1761558093213_x0slnmqt3",
      "connected": true,
      "connectionTime": "Mon Oct 27 2025 12:44:15 GMT+0300 (GMT+03:00)"
    }
  ],
  "socketsByUser": {
    "838b83b0-ba20-4025-be56-d6a7a8410c60": [...]
  },
  "userConnectionCounts": {
    "838b83b0-ba20-4025-be56-d6a7a8410c60": 3
  },
  "totalUsers": 1,
  "totalConnections": 3
}
```

## Usage

### Basic Usage

```tsx
import { OnlineUsersTable } from "@/pages/Users/OnlineUsers";

function MyComponent() {
  return (
    <div>
      <OnlineUsersTable />
    </div>
  );
}
```

### As a Full Page

```tsx
import { OnlineUsersPage } from "@/pages/Users/OnlineUsers";

// In your router
<Route path="/users/online" element={<OnlineUsersPage />} />
```

## Table Columns

| Column | Description |
|--------|-------------|
| User Name | Username of the online user |
| First Name | First name of the user |
| Last Name | Last name of the user |
| Active Connections | Number of active socket connections for the user |
| Connection Time | When the connection was established |
| Tab ID | Unique identifier for the browser tab |
| Socket ID | Unique socket connection identifier |
| Status | Visual indicator of connection status (green = connected, red = disconnected) |

## Configuration

The component uses the following environment variable:
- `VITE_API_NOTIFICATION`: Base URL for the notification service

## Dependencies

- **PrimeReact**: For UI components (DataTable, Button, Column, etc.)
- **GraphQL**: For fetching user data
- **React**: Core framework
- **Axios**: For HTTP requests (via service)

## Service Layer

The component uses `OnlineUsersService` which provides:

```typescript
const OnlineUsersService = {
  getOnlineUsers: () => Promise<OnlineUsersResponse>
};
```

## Auto-refresh

The component automatically refreshes data every 30 seconds and cleans up the interval when unmounted.

## Error Handling

- Displays toast notifications for API errors
- Graceful handling of missing user data
- Fallback to "Unknown" for missing user information

## Responsive Design

The table is responsive and works well on different screen sizes using PrimeReact's grid system.