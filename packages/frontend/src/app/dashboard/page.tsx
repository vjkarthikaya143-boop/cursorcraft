'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Document } from '@/types'
import apiClient from '@/lib/api-client'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const docs = await apiClient.getDocuments()
        setDocuments(docs)
      } catch (error) {
        toast.error('Failed to fetch documents')
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchDocuments()
    }
  }, [user])

  const handleCreateDocument = async () => {
    try {
      const newDoc = await apiClient.createDocument('Untitled Document')
      setDocuments([newDoc, ...documents])
      router.push(`/documents/${newDoc.id}`)
    } catch (error) {
      toast.error('Failed to create document')
    }
  }

  const handleDeleteDocument = async (id: string) => {
    try {
      await apiClient.deleteDocument(id)
      setDocuments(documents.filter(doc => doc.id !== id))
      toast.success('Document deleted successfully')
    } catch (error) {
      toast.error('Failed to delete document')
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in</h1>
          <Button onClick={() => router.push('/auth/signin')}>
            Go to Sign In
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user.name}!</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={handleCreateDocument}>
                Create New Document
              </Button>
              <Button variant="outline" onClick={logout}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-500">Loading documents...</div>
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              No documents yet
            </h2>
            <p className="text-gray-600 mb-6">
              Create your first document to get started with real-time collaboration.
            </p>
            <Button onClick={handleCreateDocument}>
              Create Your First Document
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <Card key={doc.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{doc.title}</CardTitle>
                  <CardDescription>
                    Created {new Date(doc.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">
                      Version {doc.version} • {doc.public ? 'Public' : 'Private'}
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                      >
                        <Link href={`/documents/${doc.id}`}>
                          Open
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  {doc._count && (
                    <div className="mt-4 text-sm text-gray-500">
                      {doc._count.cursors} active cursors • {doc._count.presence} users online
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
