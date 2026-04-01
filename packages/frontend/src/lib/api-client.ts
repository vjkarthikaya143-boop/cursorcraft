import axios, { AxiosInstance, AxiosResponse } from 'axios'
import Cookies from 'js-cookie'
import { toast } from 'react-hot-toast'
import { AuthResponse, ApiError } from '@/types'

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = Cookies.get('accessToken')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true

          try {
            const refreshToken = Cookies.get('refreshToken')
            if (!refreshToken) {
              throw new Error('No refresh token')
            }

            const response = await this.client.post('/auth/refresh', {
              refreshToken,
            })

            const { accessToken } = response.data
            Cookies.set('accessToken', accessToken)

            originalRequest.headers.Authorization = `Bearer ${accessToken}`
            return this.client(originalRequest)
          } catch (refreshError) {
            Cookies.remove('accessToken')
            Cookies.remove('refreshToken')
            window.location.href = '/auth/signin'
            return Promise.reject(refreshError)
          }
        }

        const errorMessage = this.getErrorMessage(error)
        toast.error(errorMessage)
        return Promise.reject(error)
      }
    )
  }

  private getErrorMessage(error: any): string {
    if (error.response?.data?.message) {
      return error.response.data.message
    }
    if (error.message) {
      return error.message
    }
    return 'An unexpected error occurred'
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.client.post('/auth/login', { email, password })
    const { user, accessToken, refreshToken } = response.data
    
    Cookies.set('accessToken', accessToken)
    Cookies.set('refreshToken', refreshToken)
    
    return response.data
  }

  async register(email: string, password: string, name: string, avatarUrl?: string): Promise<AuthResponse> {
    const response = await this.client.post('/auth/register', {
      email,
      password,
      name,
      avatarUrl,
    })
    
    const { user, accessToken, refreshToken } = response.data
    Cookies.set('accessToken', accessToken)
    Cookies.set('refreshToken', refreshToken)
    
    return response.data
  }

  async logout(): Promise<void> {
    try {
      await this.client.post('/auth/logout')
    } finally {
      Cookies.remove('accessToken')
      Cookies.remove('refreshToken')
    }
  }

  async getCurrentUser() {
    const response = await this.client.get('/auth/me')
    return response.data
  }

  // Documents endpoints
  async getDocuments() {
    const response = await this.client.get('/documents')
    return response.data
  }

  async getDocument(id: string) {
    const response = await this.client.get(`/documents/${id}`)
    return response.data
  }

  async createDocument(title: string, contentText?: string, publicDoc = false) {
    const response = await this.client.post('/documents', {
      title,
      contentText,
      public: publicDoc,
    })
    return response.data
  }

  async updateDocument(id: string, data: Partial<{ title: string; contentText: string; public: boolean }>) {
    const response = await this.client.patch(`/documents/${id}`, data)
    return response.data
  }

  async deleteDocument(id: string) {
    const response = await this.client.delete(`/documents/${id}`)
    return response.data
  }

  async getDocumentEdits(id: string, limit = 100) {
    const response = await this.client.get(`/documents/${id}/edits?limit=${limit}`)
    return response.data
  }

  async addDocumentEdit(id: string, editType: string, contentDelta: string, version: number) {
    const response = await this.client.post(`/documents/${id}/edits`, {
      editType,
      contentDelta,
      version,
    })
    return response.data
  }

  // Collaboration endpoints
  async getDocumentPresence(documentId: string) {
    const response = await this.client.get(`/documents/${documentId}/presence`)
    return response.data
  }

  async updateDocumentPresence(documentId: string, online: boolean) {
    const response = await this.client.put(`/documents/${documentId}/presence`, { online })
    return response.data
  }

  async getDocumentCursors(documentId: string) {
    const response = await this.client.get(`/documents/${documentId}/cursors`)
    return response.data
  }

  async updateDocumentCursor(documentId: string, cursorData: {
    cursorLine: number
    cursorCharacter: number
    selectionStart?: string
    selectionEnd?: string
  }) {
    const response = await this.client.post(`/documents/${documentId}/cursors`, cursorData)
    return response.data
  }

  async getDocumentComments(documentId: string) {
    const response = await this.client.get(`/documents/${documentId}/comments`)
    return response.data
  }

  async addDocumentComment(documentId: string, text: string, position: { line: number; character: number }) {
    const response = await this.client.post(`/documents/${documentId}/comments`, {
      text,
      position,
    })
    return response.data
  }

  async resolveDocumentComment(documentId: string, commentId: string) {
    const response = await this.client.put(`/documents/${documentId}/comments/${commentId}/resolve`)
    return response.data
  }
}

export const apiClient = new ApiClient()
export default apiClient
