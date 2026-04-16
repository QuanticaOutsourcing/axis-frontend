'use server'

// Backend URL configuration - can be overridden via environment variables
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const API_SECRET_KEY = process.env.API_SECRET_KEY || process.env.NEXT_PUBLIC_API_SECRET_KEY || ''

// Helper function to create headers with API key and auth token
function getHeaders(includeAuth?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  
  // Add API key if available
  if (API_SECRET_KEY) {
    headers['X-API-Key'] = API_SECRET_KEY
  }
  
  // Add authorization token if provided
  if (includeAuth) {
    headers['Authorization'] = `Bearer ${includeAuth}`
  }
  
  return headers
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ChangePasswordResponse {
  success: boolean
  message: string
  error?: string
}

/**
 * Change user password
 */
export async function changePassword(
  data: ChangePasswordRequest,
  token: string
): Promise<ChangePasswordResponse> {
  try {
    if (!token) {
      return {
        success: false,
        message: 'Authentication required',
        error: 'No authentication token provided'
      }
    }

    const response = await fetch(`${BACKEND_URL}/api/user/change-password`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      // Handle specific error cases
      if (response.status === 401) {
        return {
          success: false,
          message: 'Current password is incorrect',
          error: 'Invalid current password'
        }
      }
      
      if (response.status === 400) {
        const errorData = await response.json()
        return {
          success: false,
          message: errorData.error || 'Invalid password data',
          error: errorData.error
        }
      }

      return {
        success: false,
        message: 'Failed to change password',
        error: `HTTP ${response.status}`
      }
    }

    const result = await response.json()
    
    return {
      success: true,
      message: result.message || 'Password changed successfully'
    }
  } catch (error) {
    console.error('Error changing password:', error)
    return {
      success: false,
      message: 'Network error occurred',
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
