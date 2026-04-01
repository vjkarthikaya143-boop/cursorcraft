'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useSocket } from '@/contexts/socket-context'
import { Document, Cursor, Presence, Comment } from '@/types'
import apiClient from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Users, MessageSquare, Settings } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DocumentEditorPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const { socket, isConnected, joinDocument, leaveDocument, updateCursor } = useSocket()
  
  const [document, setDocument] = useState<Document | null>(null)
  const [cursors, setCursors] = useState<Cursor[]>([])
  const [presence, setPresence] = useState<Presence[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [editorContent, setEditorContent] = useState('')
  
  const documentId = params.id as string

  useEffect(() => {
    if (!documentId || !user) return

    const loadDocument = async () => {
      try {
        const doc = await apiClient.getDocument(documentId)
        setDocument(doc)
        setEditorContent(doc.contentText || '')
        setLoading(false)
      } catch (error) {
        toast.error('Failed to load document')
        router.push('/dashboard')
      }
    }

    loadDocument()

    if (isConnected && socket) {
      joinDocument(documentId)
    }

    return () => {
      if (socket) {
        leaveDocument(documentId)
      }
    }
  }, [documentId, user, isConnected, socket])

  useEffect(() => {
    if (!socket) return

    socket.on('document-state', (data) => {
      setCursors(data.cursors || [])
      setPresence(data.presence || [])
    })

    socket.on('user-joined', (data) => {
      toast.success(`${data.userId} joined the document`)
    })

    socket.on('user-left', (data) => {
      toast(`${data.userId} left the document`)
    })

    socket.on('cursor-updated', (data) => {
      setCursors(prev => prev.map(cursor => 
        cursor.userId === data.userId ? { ...cursor, ...data.cursor } : cursor
      ))
    })

    socket.on('presence-updated', (data) => {
      setPresence(prev => prev.map(p => 
        p.userId === data.userId ? { ...p, ...data.presence } : p
      ))
    })

    socket.on('comment-added', (data) => {
      setComments(prev => [data.comment, ...prev])
      toast.success('New comment added')
    })

    socket.on('comment-resolved', (data) => {
      setComments(prev => prev.map(comment => 
        comment.id === data.comment.id ? { ...comment, resolved: true } : comment
      ))
    })

    return () => {
      socket.off('document-state')
      socket.off('user-joined')
      socket.off('user-left')
      socket.off('cursor-updated')
      socket.off('presence-updated')
      socket.off('comment-added')
      socket.off('comment-resolved')
    }
  }, [socket])

  const handleEditorChange = (value: string) => {
    setEditorContent(value)
    
    if (socket && document) {
      updateCursor(documentId, {
        cursorLine: 0,
        cursorCharacter: value.length,
      })
    }
  }

  const handleAddComment = async (text: string, position: { line: number; character: number }) => {
    try {
      await apiClient.addDocumentComment(documentId, text, position)
      toast.success('Comment added successfully')
    } catch (error) {
      toast.error('Failed to add comment')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg">Loading document...</div>
        </div>
      </div>
    )
  }

  if (!document) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600">Document not found</div>
          <Button onClick={() => router.push('/dashboard')} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => router.push('/dashboard')}>
                ← Back
              </Button>
              <div>
                <h1 className="text-xl font-semibold">{document.title}</h1>
                <p className="text-sm text-gray-500">
                  Version {document.version} • {isConnected ? 'Connected' : 'Disconnected'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                {presence.length} online
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MessageSquare className="w-4 h-4" />
                {comments.filter(c => !c.resolved).length} unresolved
              </div>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-screen pt-16">
        <div className="flex-1 flex">
          <div className="flex-1 p-4">
            <div className="bg-white rounded-lg shadow-sm border h-full">
              <textarea
                value={editorContent}
                onChange={(e) => handleEditorChange(e.target.value)}
                className="w-full h-full p-4 border-0 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Start typing your document here..."
              />
            </div>
          </div>

          <div className="w-80 border-l bg-gray-50 p-4">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Active Users ({presence.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {presence.map((user) => (
                      <div key={user.id} className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={user.user?.avatarUrl} />
                          <AvatarFallback style={{ backgroundColor: user.color }}>
                            {user.user?.name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{user.user?.name}</div>
                          <div className="text-xs text-green-600">Online</div>
                        </div>
                      </div>
                    ))}
                    {presence.length === 0 && (
                      <div className="text-sm text-gray-500">No active users</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Comments ({comments.filter(c => !c.resolved).length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {comments.filter(c => !c.resolved).map((comment) => (
                      <div key={comment.id} className="border rounded-lg p-3">
                        <div className="flex items-center space-x-2 mb-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={comment.user?.avatarUrl} />
                            <AvatarFallback>
                              {comment.user?.name?.charAt(0) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{comment.user?.name}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm">{comment.text}</p>
                      </div>
                    ))}
                    {comments.filter(c => !c.resolved).length === 0 && (
                      <div className="text-sm text-gray-500">No unresolved comments</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
