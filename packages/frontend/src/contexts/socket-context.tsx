'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './auth-context'
import { Cursor, Presence, Comment, Document } from '@/types'

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  joinDocument: (documentId: string) => void
  leaveDocument: (documentId: string) => void
  updateCursor: (documentId: string, cursorData: Partial<Cursor>) => void
  sendEdit: (documentId: string, editData: any) => void
  updatePresence: (documentId: string, online: boolean) => void
  addComment: (documentId: string, comment: { text: string; position: { line: number; character: number } }) => void
  resolveComment: (documentId: string, commentId: string) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export function useSocket() {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

interface SocketProviderProps {
  children: ReactNode
}

export function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return

    const newSocket = io(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001', {
      path: '/documents',
      auth: {
        token: localStorage.getItem('accessToken'),
      },
    })

    newSocket.on('connect', () => {
      setIsConnected(true)
      console.log('Connected to WebSocket server')
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
      console.log('Disconnected from WebSocket server')
    })

    newSocket.on('authenticated', (data) => {
      console.log('Authenticated with WebSocket server:', data)
    })

    newSocket.on('error', (error) => {
      console.error('WebSocket error:', error)
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [user])

  const joinDocument = (documentId: string) => {
    if (socket) {
      socket.emit('join-document', { documentId })
    }
  }

  const leaveDocument = (documentId: string) => {
    if (socket) {
      socket.emit('leave-document', { documentId })
    }
  }

  const updateCursor = (documentId: string, cursorData: Partial<Cursor>) => {
    if (socket) {
      socket.emit('cursor-update', {
        documentId,
        ...cursorData,
      })
    }
  }

  const sendEdit = (documentId: string, editData: any) => {
    if (socket) {
      socket.emit('content-edit', {
        documentId,
        ...editData,
      })
    }
  }

  const updatePresence = (documentId: string, online: boolean) => {
    if (socket) {
      socket.emit('presence-update', {
        documentId,
        online,
      })
    }
  }

  const addComment = (documentId: string, comment: { text: string; position: { line: number; character: number } }) => {
    if (socket) {
      socket.emit('comment-add', {
        documentId,
        ...comment,
      })
    }
  }

  const resolveComment = (documentId: string, commentId: string) => {
    if (socket) {
      socket.emit('comment-resolve', {
        documentId,
        commentId,
      })
    }
  }

  const value = {
    socket,
    isConnected,
    joinDocument,
    leaveDocument,
    updateCursor,
    sendEdit,
    updatePresence,
    addComment,
    resolveComment,
  }

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}
