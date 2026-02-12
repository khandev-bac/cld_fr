# API Documentation

Base URL: `http://localhost:5000/api` (development)  
Production URL: Your production domain

All API responses follow a consistent format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE"
  }
}
```

---

## Authentication

All endpoints except `/api/auth/signup`, `/api/auth/login`, and `/api/health` require authentication via Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## Health Check

### GET /api/health

Check if the API is running.

**Request:**
- No authentication required
- No request body

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 12345.67
  }
}
```

**Status Codes:**
- `200` - Success

---

## Authentication Endpoints

### POST /api/auth/signup

Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Validation:**
- `email`: Valid email address (required)
- `password`: Minimum 8 characters (required)
- `name`: 1-100 characters (required)

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

**Status Codes:**
- `201` - User created successfully
- `400` - Validation error
- `409` - User already exists
- `429` - Too many requests (rate limited)
- `500` - Server error

---

### POST /api/auth/login

Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Validation:**
- `email`: Valid email address (required)
- `password`: Required

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

**Status Codes:**
- `200` - Login successful
- `400` - Validation error
- `401` - Invalid credentials
- `429` - Too many requests (rate limited)
- `500` - Server error

---

### GET /api/auth/me

Get current authenticated user information.

**Request:**
- Requires authentication
- No request body

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

**Status Codes:**
- `200` - Success
- `401` - Not authenticated
- `500` - Server error

---

### POST /api/auth/logout

Logout current user (client-side token removal).

**Request:**
- Requires authentication
- No request body

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true
  }
}
```

**Status Codes:**
- `200` - Success
- `401` - Not authenticated

---

## Chat Endpoints

All chat endpoints require authentication.

### POST /api/chat/message

Send a message to Groq AI and get a non-streaming response.

**Request:**
```json
{
  "message": "Hello, how are you?",
  "conversationId": "uuid (optional)",
  "model": "mixtral-8x7b-32768 (optional)",
  "temperature": 0.7 (optional, 0-2)
}
```

**Validation:**
- `message`: 1-2000 characters (required)
- `conversationId`: Valid UUID (optional)
- `model`: Valid Groq model name (optional)
- `temperature`: Number between 0-2 (optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "response": "I'm doing well, thank you for asking!",
    "messageId": "uuid",
    "conversationId": "uuid",
    "tokensUsed": 150
  }
}
```

**Status Codes:**
- `200` - Message sent successfully
- `400` - Validation error
- `401` - Not authenticated
- `404` - Conversation not found
- `429` - Too many requests (rate limited)
- `500` - Server error or Groq API error

---

### POST /api/chat/stream

Send a message to Groq AI and get a streaming response via Server-Sent Events (SSE).

**Request:**
```json
{
  "message": "Tell me a story",
  "conversationId": "uuid (optional)",
  "model": "mixtral-8x7b-32768 (optional)",
  "temperature": 0.7 (optional, 0-2)
}
```

**Validation:**
- Same as `/api/chat/message`

**Response:**
Server-Sent Events stream with the following format:

```
data: {"content": "Once", "done": false}

data: {"content": " upon", "done": false}

data: {"content": " a time", "done": false}

...

data: {"content": "", "done": true, "conversationId": "uuid"}
```

Each chunk contains:
- `content`: The text chunk to append
- `done`: Boolean indicating if stream is complete
- `conversationId`: UUID of the conversation (only in final message)

**Status Codes:**
- `200` - Stream started successfully
- `400` - Validation error
- `401` - Not authenticated
- `404` - Conversation not found
- `429` - Too many requests (rate limited)
- `500` - Server error or Groq API error

**Usage Example (JavaScript):**
```javascript
const eventSource = new EventSource('/api/chat/stream', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ message: 'Hello' })
});

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.done) {
    eventSource.close();
  } else {
    appendContent(data.content);
  }
};
```

---

### GET /api/chat/history/:conversationId

Get all messages in a conversation.

**Request:**
- Requires authentication
- URL parameter: `conversationId` (UUID)

**Response:**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "uuid",
        "conversation_id": "uuid",
        "role": "user",
        "content": "Hello",
        "tokens_used": null,
        "created_at": "2024-01-01T00:00:00.000Z"
      },
      {
        "id": "uuid",
        "conversation_id": "uuid",
        "role": "assistant",
        "content": "Hi there!",
        "tokens_used": 10,
        "created_at": "2024-01-01T00:00:01.000Z"
      }
    ]
  }
}
```

**Status Codes:**
- `200` - Success
- `401` - Not authenticated
- `404` - Conversation not found
- `500` - Server error

---

### POST /api/chat/conversation

Create a new conversation.

**Request:**
```json
{
  "title": "My Conversation (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "conversationId": "uuid"
  }
}
```

**Status Codes:**
- `201` - Conversation created
- `401` - Not authenticated
- `500` - Server error

---

### GET /api/chat/conversations

Get all conversations for the authenticated user.

**Request:**
- Requires authentication
- No request body

**Response:**
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "title": "My Conversation",
        "model_used": "mixtral-8x7b-32768",
        "created_at": "2024-01-01T00:00:00.000Z",
        "updated_at": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

**Status Codes:**
- `200` - Success
- `401` - Not authenticated
- `500` - Server error

---

### DELETE /api/chat/conversation/:id

Delete a conversation.

**Request:**
- Requires authentication
- URL parameter: `id` (UUID)

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true
  }
}
```

**Status Codes:**
- `200` - Conversation deleted
- `401` - Not authenticated
- `404` - Conversation not found
- `500` - Server error

---

## Models Endpoint

### GET /api/models

Get list of available Groq models.

**Request:**
- Requires authentication
- No request body

**Response:**
```json
{
  "success": true,
  "data": {
    "models": [
      "mixtral-8x7b-32768",
      "llama2-70b-4096",
      "gemma-7b-it"
    ]
  }
}
```

**Status Codes:**
- `200` - Success
- `401` - Not authenticated
- `500` - Server error

---

## Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Request validation failed |
| `UNAUTHORIZED` | Authentication required or token invalid |
| `USER_EXISTS` | User already exists |
| `INVALID_CREDENTIALS` | Invalid email or password |
| `NOT_FOUND` | Resource not found |
| `CONFLICT` | Resource conflict |
| `MESSAGE_ERROR` | Error sending message |
| `STREAM_ERROR` | Error in streaming response |
| `INTERNAL_ERROR` | Internal server error |

---

## Rate Limiting

- **Authentication endpoints**: 5 requests per 15 minutes per IP
- **Chat endpoints**: 100 requests per 15 minutes per IP
- **Other endpoints**: No rate limiting

Rate limit headers:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Time when limit resets (Unix timestamp)

When rate limited, you'll receive:
- Status code: `429`
- Error message: "Too many requests from this IP, please try again later."

---

## Groq Models

Available models and their characteristics:

### mixtral-8x7b-32768 (Default)
- **Speed**: ~1000 tokens/sec
- **Context**: 32K tokens
- **Best for**: General tasks, code, creative writing
- **Latency**: <100ms average

### llama2-70b-4096
- **Speed**: ~400 tokens/sec
- **Context**: 4K tokens
- **Best for**: Long reasoning, complex tasks
- **Latency**: <200ms average

### gemma-7b-it
- **Speed**: ~2000 tokens/sec
- **Context**: 8K tokens
- **Best for**: Fast responses, lightweight tasks
- **Latency**: <50ms average

---

## Production Considerations

### Connection Pooling
The backend uses Drizzle ORM with PostgreSQL connection pooling:
- Maximum 20 connections
- Idle timeout: 20 seconds
- Connection timeout: 10 seconds

### Security
- Helmet.js for security headers (production)
- CORS configured for allowed origins
- JWT token authentication
- Rate limiting on all endpoints
- Input validation with Zod
- SQL injection protection via Drizzle ORM

### Performance
- Response compression enabled
- Connection pooling
- Efficient database queries with Drizzle
- Streaming support for real-time responses

### Monitoring
- Structured logging with Pino
- Error tracking
- Request logging
- Health check endpoint

---

## Example Usage

### Complete Flow: Signup → Login → Send Message

```bash
# 1. Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'

# Response contains token, save it

# 2. Send a message
curl -X POST http://localhost:5000/api/chat/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "message": "Hello, how are you?",
    "model": "mixtral-8x7b-32768"
  }'

# 3. Get conversation history
curl -X GET http://localhost:5000/api/chat/history/CONVERSATION_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 4. Get all conversations
curl -X GET http://localhost:5000/api/chat/conversations \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Support

For issues or questions, please check:
- Backend logs for detailed error messages
- Health endpoint for service status
- Rate limit headers for throttling information
