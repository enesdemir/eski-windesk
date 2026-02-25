# User Creation Queue Processor

## Overview
This module implements a BullMQ queue system to handle delayed processing of user creation data when the `sync_users_to_freeipa` feature flag is enabled. It specifically handles employee-to-user updates by finding users via TCKN and updating their request types and details.

## Architecture

### Files
- **user-creation.processor.ts**: Processor that handles delayed user creation jobs and user updates
- **users.service.ts**: Updated to add jobs to the queue after user creation with TCKN data
- **users.module.ts**: Registers the BullMQ queue

### Queue Configuration
- **Queue Name**: `user-creation`
- **Job Name**: `delayed-user-creation`
- **Delay**: 10 minutes (600,000 milliseconds)
- **Retry Policy**: 3 attempts with exponential backoff starting at 2 seconds

## How It Works

### User Creation Flow

1. When a user is created via `gqlCreateUser()` and the feature flag `sync_users_to_freeipa` is enabled:
   - User is created in FreeIPA
   - TCKN (Turkish Citizen ID) is extracted from username
   - A job is added to the `user-creation` queue with the user input data and TCKN
   - Job is delayed for 10 minutes

2. After 10 minutes:
   - The `UserCreationProcessor` processes the job
   - Searches for user by TCKN using `getUserByProperties({ username: tckn })`
   - If user is found:
     - Updates user details (firstName, lastName, email, phone, etc.)
     - Updates workspace request types if provided
     - Returns success with updated fields
   - If user is not found:
     - Logs warning and returns failure status

### Employee Edit Form Integration

When an employee edit form creates a user with a "create user" button:
- The TCKN from the employee form is used as the username
- User is created in FreeIPA immediately
- Request types and workspace assignments are included in the job data
- After 10 minutes, the queue processor:
  1. Finds the user by TCKN (username)
  2. Updates the user with all provided details
  3. Assigns workspace request types to the user

## Job Data Structure

```typescript
interface UserCreationJobData {
  userInput: UserInput;    // Original GraphQL user input
  header: any;             // Request headers
  timestamp: number;       // Job creation timestamp
  tckn?: string;          // Turkish Citizen ID (used as username)
  employeeData?: any;     // Additional employee data
}
```

### UserInput Fields Supported for Update

- `firstName`: User's first name
- `lastName`: User's last name
- `email`: User's email address
- `phone`: User's phone number
- `company`: Company name
- `department`: Department name
- `jobTitle`: Job title
- `language`: Preferred language
- `timeZone`: Time zone
- `dateFormat`: Date format preference
- `accessType`: Access type (MOBILE, WEB, BOTH)
- `gender`: Gender
- `employeeType`: Employee type/category
- `pid`: Personnel ID
- `imageUrl`: Profile image URL
- `workSpaces`: Array of workspace request types

## Configuration Options

You can modify the queue behavior in `users.service.ts`:

```typescript
await this.userCreationQueue.add('delayed-user-creation', jobData, {
  delay: 10 * 60 * 1000,        // Delay in milliseconds (10 minutes)
  attempts: 3,                   // Number of retry attempts
  backoff: {
    type: 'exponential',         // Backoff strategy
    delay: 2000,                 // Initial backoff delay
  },
  removeOnComplete: false,       // Keep completed jobs
  removeOnFail: false,          // Keep failed jobs
});
```

## Extending the Processor

The processor in `user-creation.processor.ts` already implements user lookup and update logic. You can extend it further:

```typescript
@Process('delayed-user-creation')
async handleDelayedUserCreation(job: Job<UserCreationJobData>) {
  const { userInput, header, tckn, employeeData } = job.data;
  
  // Current implementation:
  // 1. Finds user by TCKN
  // 2. Updates user details
  // 3. Updates workspace request types
  
  // You can add additional logic:
  // - Send notifications
  // - Sync to external systems
  // - Update analytics
  // - Trigger workflows
  // - etc.
}
```

## User Lookup by TCKN

The processor uses OGM (Object-Graph Mapping) with the `CONTAINS` operator to find users:

```typescript
const users = await this.usersModelClass.userModel.find({
  selectionSet: `{
    uid
    username
    referenceId
    firstName
    lastName
    email
  }`,
  where: {
    username_CONTAINS: tckn,
    isDeleted: false,
    usersParentOfConnection_SOME: {
      edge: {
        isDeleted: false,
      },
      node: {
        isDeleted: false,
        realm,
      },
    },
  },
});
```

This searches for users where the `username` field **contains** the TCKN, allowing flexible matching even if the username has additional characters.

## User Update Methods

The processor uses two repository methods:

### 1. Update User Details
```typescript
await this.userRepository.updateUser(
  user.referenceId,
  updateData,
  header
);
```

### 2. Update Workspace Request Types
```typescript
await this.userRepository.gqlUpdateUserWorkSpaceRequestType(
  user.referenceId,
  userInput.workSpaces,
  header
);
```

## Monitoring

### View Queue Status

You can monitor the queue using Bull Board or by accessing Redis directly. The jobs are stored in Redis with keys like:
- `bull:user-creation:active`
- `bull:user-creation:completed`
- `bull:user-creation:failed`
- `bull:user-creation:delayed`

### Logs

The processor provides detailed logging:
- Job processing start/completion
- Delay duration
- TCKN and user search
- User found/not found status
- Fields updated
- Workspace request types updated
- Success/failure status

### Example Log Output

```
[UserService] User 12345678901 created successfully in FreeIPA
[UserService] Added delayed job 123 to user-creation queue. Will process in 10 minutes.
[UserService] Job will search for user with TCKN: 12345678901 and update with request types
... (10 minutes later) ...
[UserCreationProcessor] Processing delayed user creation job 123
[UserCreationProcessor] Job was delayed for 600123ms (600s)
[UserCreationProcessor] Searching for user with TCKN: 12345678901
[UserCreationProcessor] Found user: 12345678901 (UID: abc123, ReferenceId: ref-456)
[UserCreationProcessor] Updating user details: {"firstName":"John","lastName":"Doe","email":"john@example.com"}
[UserCreationProcessor] Successfully updated user details for: 12345678901
[UserCreationProcessor] Updating user workspaces: [{"workSpaceId":"ws-1","requestTypes":[...]}]
[UserCreationProcessor] Successfully updated workspace request types for user: 12345678901
```

## Error Handling

- Jobs automatically retry up to 3 times on failure
- Exponential backoff between retries (2s, 4s, 8s)
- Failed jobs are preserved for debugging
- Errors are logged with full stack traces
- User not found is logged as warning (not an error)

## Return Values

### Success (User Found and Updated)
```typescript
{
  success: true,
  username: "12345678901",
  userId: "ref-456",
  processedAt: "2025-11-06T10:30:00.000Z",
  message: "User found and updated successfully",
  updatedFields: ["firstName", "lastName", "email", "phone"],
  workspacesUpdated: 2
}
```

### Failure (User Not Found)
```typescript
{
  success: false,
  tckn: "12345678901",
  processedAt: "2025-11-06T10:30:00.000Z",
  message: "User not found with provided TCKN"
}
```

### Failure (No TCKN Provided)
```typescript
{
  success: false,
  processedAt: "2025-11-06T10:30:00.000Z",
  message: "No TCKN provided to search for user"
}
```

## Dependencies

This feature requires:
- `@nestjs/bull`: ^10.2.3
- `bull`: ^4.16.5
- Redis server running and configured

## Environment Variables

Ensure these are set in your environment:
- `CACHE_HOST`: Redis host
- `CACHE_PORT`: Redis port
- `FEATURE_FLAG_URL`: Feature flag GraphQL endpoint
- `FEATURE_FLAG_CUSTOMER`: Customer instance
- `FEATURE_FLAG_STAGE_NAME`: Stage name for feature flags

## Use Cases

### 1. Employee Form Creates User
Employee edit form has a "Create User" button that:
1. Creates user in FreeIPA with TCKN as username
2. Queues update job with employee details and request types
3. After 10 minutes, user is found and updated automatically

### 2. Request Type Assignment
When creating a user from employee form:
- Workspace IDs and request types are stored in job
- After delay, request types are assigned to the found user
- No manual assignment needed

### 3. Bulk User Updates
Multiple users can be created and queued:
- Each job processes independently
- Retry logic handles temporary failures
- All updates are logged and tracked
