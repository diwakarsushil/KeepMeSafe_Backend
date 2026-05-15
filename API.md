# Notes Keep API Documentation

Base URL: `http://localhost:5000/api`

All responses follow this format:
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Authentication

### Register User
Create a new user account.

**POST** `/api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | User's full name (max 50 chars) |
| email | string | Yes | Valid email address (unique) |
| password | string | Yes | Min 6 characters |

**Response `201`:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Login User
Authenticate and receive a JWT token.

**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error `401`:**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### Get Current User
Retrieve the authenticated user's profile.

**GET** `/api/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

### Update Profile
Update user's name and/or avatar.

**PUT** `/api/auth/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "John Updated",
      "email": "john@example.com",
      "avatar": "https://example.com/avatar.jpg",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

### Change Password
Update the user's password.

**PUT** `/api/auth/change-password`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword456"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

---

## Notes

All note endpoints require authentication. Include the JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

### Get All Notes
Retrieve notes with filtering, searching, and pagination.

**GET** `/api/notes`

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| search | string | "" | Full-text search query |
| category | string | "" | Filter by category |
| archived | string | "false" | "true", "false" |
| trashed | string | "false" | "true", "false" |
| favorite | string | "" | "true" to get only favorites |
| sortBy | string | "updatedAt" | Field to sort by |
| sortOrder | string | "desc" | "asc" or "desc" |

**Available Categories:**
`General`, `Personal`, `Work`, `Ideas`, `Tasks`, `Shopping`, `Health`, `Finance`, `Education`, `Other`

**Example:**
```
GET /api/notes?search=meeting&category=Work&archived=false&page=1&limit=10
```

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
        "title": "Meeting Notes",
        "content": "Discussed project timeline...",
        "category": "Work",
        "color": "#dbeafe",
        "tags": ["meeting", "project"],
        "pinned": true,
        "archived": false,
        "favorite": false,
        "trashed": false,
        "userId": "64f1a2b3c4d5e6f7a8b9c0d2",
        "reminder": null,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "pages": 3
    }
  }
}
```

---

### Get Single Note
Retrieve a specific note by ID.

**GET** `/api/notes/:id`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "note": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "title": "Meeting Notes",
      "content": "Discussed project timeline...",
      "category": "Work",
      "color": "#dbeafe",
      "tags": ["meeting", "project"],
      "pinned": true,
      "archived": false,
      "favorite": false,
      "trashed": false,
      "userId": "64f1a2b3c4d5e6f7a8b9c0d2",
      "reminder": null,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error `404`:**
```json
{
  "success": false,
  "message": "Note not found"
}
```

---

### Create Note
Create a new note.

**POST** `/api/notes`

**Request Body:**
```json
{
  "title": "Shopping List",
  "content": "Milk, Eggs, Bread",
  "category": "Shopping",
  "color": "#fce7f3",
  "tags": ["groceries", "weekly"],
  "pinned": false,
  "favorite": false
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| title | string | Yes | - | Note title (max 200 chars) |
| content | string | No | "" | Note content |
| category | string | No | "General" | Note category |
| color | string | No | "#ffffff" | Background color hex |
| tags | string[] | No | [] | Array of tag strings |
| pinned | boolean | No | false | Pin to top |
| favorite | boolean | No | false | Mark as favorite |
| reminder | date | No | null | Reminder date |

**Response `201`:**
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "note": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "title": "Shopping List",
      "content": "Milk, Eggs, Bread",
      "category": "Shopping",
      "color": "#fce7f3",
      "tags": ["groceries", "weekly"],
      "pinned": false,
      "archived": false,
      "favorite": false,
      "trashed": false,
      "userId": "64f1a2b3c4d5e6f7a8b9c0d2",
      "reminder": null,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

### Update Note
Update an existing note.

**PUT** `/api/notes/:id`

**Request Body:**
```json
{
  "title": "Updated Shopping List",
  "content": "Milk, Eggs, Bread, Butter",
  "color": "#d1fae5",
  "tags": ["groceries", "weekly", "urgent"]
}
```

Only include fields you want to update. All fields from Create Note are supported.

**Response `200`:**
```json
{
  "success": true,
  "message": "Note updated successfully",
  "data": {
    "note": { ... }
  }
}
```

---

### Delete Note
Soft-delete a note (moves to trash).

**DELETE** `/api/notes/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note deleted successfully"
}
```

---

### Toggle Pin
Pin or unpin a note.

**PATCH** `/api/notes/pin/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note pinned",
  "data": {
    "note": {
      "pinned": true
    }
  }
}
```

---

### Toggle Archive
Archive or unarchive a note. Unpinning happens automatically on archive.

**PATCH** `/api/notes/archive/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note archived",
  "data": {
    "note": {
      "archived": true,
      "pinned": false
    }
  }
}
```

---

### Toggle Favorite
Add or remove from favorites.

**PATCH** `/api/notes/favorite/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note added to favorites",
  "data": {
    "note": {
      "favorite": true
    }
  }
}
```

---

### Toggle Trash
Move to trash or restore from trash.

**PATCH** `/api/notes/trash/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note moved to trash",
  "data": {
    "note": {
      "trashed": true,
      "pinned": false,
      "archived": false,
      "favorite": false
    }
  }
}
```

---

### Restore from Trash
Restore a trashed note.

**PATCH** `/api/notes/restore/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note restored successfully",
  "data": {
    "note": {
      "trashed": false
    }
  }
}
```

---

### Permanent Delete
Permanently delete a note (must be in trash).

**DELETE** `/api/notes/permanent/:id`

**Response `200`:**
```json
{
  "success": true,
  "message": "Note permanently deleted"
}
```

---

### Empty Trash
Permanently delete all notes in trash.

**DELETE** `/api/notes/empty-trash`

**Response `200`:**
```json
{
  "success": true,
  "message": "Trash emptied successfully"
}
```

---

### Get Statistics
Get notes statistics and analytics.

**GET** `/api/notes/stats`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 45,
      "active": 38,
      "archived": 5,
      "favorites": 12,
      "trashed": 2,
      "pinned": 3
    },
    "categories": [
      { "_id": "Work", "count": 15 },
      { "_id": "Personal", "count": 12 },
      { "_id": "Ideas", "count": 8 }
    ],
    "recentNotes": [
      {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
        "title": "Meeting Notes",
        "category": "Work",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid/missing token) |
| 404 | Not Found |
| 500 | Server Error |

## Rate Limiting

- **Limit:** 100 requests per 15 minutes per IP
- **Header:** `X-RateLimit-Limit`, `X-RateLimit-Remaining`

## Security

- All passwords are hashed with bcrypt (12 rounds)
- JWT tokens expire after 7 days (configurable via `JWT_EXPIRE`)
- MongoDB queries are sanitized to prevent NoSQL injection
- CORS is configured for the frontend origin
- Helmet sets secure HTTP headers
