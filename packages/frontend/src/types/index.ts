export interface User {
  id: string
  email: string
  name: string
  role: 'VIEWER' | 'CONTRIBUTOR' | 'EDITOR' | 'ADMIN'
  avatarUrl?: string
  createdAt: string
  lastLogin?: string
}

export interface Document {
  id: string
  title: string
  slug: string
  contentText: string
  contentHtml?: string
  version: number
  public: boolean
  createdBy: string
  updatedBy?: string
  createdAt: string
  updatedAt: string
  creator?: {
    id: string
    name: string
    email: string
  }
  _count?: {
    cursors: number
    presence: number
  }
}

export interface Cursor {
  id: string
  documentId: string
  userId: string
  cursorLine: number
  cursorCharacter: number
  selectionStart?: string
  selectionEnd?: string
  color: string
  lastSeen: string
  user?: {
    id: string
    name: string
    avatarUrl?: string
  }
}

export interface Presence {
  id: string
  documentId: string
  userId: string
  online: boolean
  color: string
  lastSeen: string
  user?: {
    id: string
    name: string
    avatarUrl?: string
  }
}

export interface Comment {
  id: string
  documentId: string
  userId: string
  text: string
  position: string
  createdAt: string
  resolved: boolean
  user?: {
    id: string
    name: string
    avatarUrl?: string
  }
}

export interface Edit {
  id: string
  documentId: string
  userId: string
  editType: 'INSERT' | 'DELETE' | 'FORMAT'
  contentDelta: string
  timestamp: string
  version: number
  user?: {
    id: string
    name: string
    avatarUrl?: string
  }
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  name: string
  avatarUrl?: string
}

export interface ApiError {
  message: string
  statusCode?: number
  error?: string
}

export interface SocketEvent {
  type: string
  payload: any
}

export interface DocumentState {
  document: Document | null
  cursors: Cursor[]
  presence: Presence[]
  comments: Comment[]
  isConnected: boolean
}
