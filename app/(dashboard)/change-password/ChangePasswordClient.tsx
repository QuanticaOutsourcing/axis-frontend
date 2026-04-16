"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Eye, EyeOff } from "lucide-react"
import { changePassword } from "@/app/actions/auth"

export default function ChangePasswordClient() {
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const validateField = (name: string, value: string, allData = formData) => {
    let error = ''
    
    switch (name) {
      case 'oldPassword':
        if (!value) {
          error = 'Current password is required'
        }
        break
      case 'newPassword':
        if (!value) {
          error = 'New password is required'
        } else if (value.length < 8) {
          error = 'Password must be at least 8 characters'
        } else if (value === allData.oldPassword) {
          error = 'New password must be different from current password'
        } else {
          const hasNumber = /\d/.test(value)
          const hasUpperCase = /[A-Z]/.test(value)
          
          if (!hasNumber) {
            error = 'Password must contain at least one number'
          } else if (!hasUpperCase) {
            error = 'Password must contain at least one uppercase letter'
          }
        }
        break
      case 'confirmPassword':
        if (!value) {
          error = 'Please confirm your new password'
        } else if (value !== allData.newPassword) {
          error = 'Passwords do not match'
        }
        break
    }
    
    setFieldErrors(prev => ({
      ...prev,
      [name]: error
    }))
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const newFormData = {
      ...formData,
      [name]: value
    }
    
    setFormData(newFormData)
    
    // Clear general error when user starts typing
    if (error) setError('')
    
    // Validate the current field with updated data
    validateField(name, value, newFormData)
    
    // If confirming password, also re-validate new password
    if (name === 'confirmPassword') {
      validateField('newPassword', newFormData.newPassword, newFormData)
    }
  }

  const validateForm = () => {
    // Validate all fields
    validateField('oldPassword', formData.oldPassword)
    validateField('newPassword', formData.newPassword)
    validateField('confirmPassword', formData.confirmPassword)
    
    // Check password requirements
    const hasNumber = /\d/.test(formData.newPassword)
    const hasUpperCase = /[A-Z]/.test(formData.newPassword)
    
    // Check if any field has errors
    const hasErrors = !formData.oldPassword || !formData.newPassword || !formData.confirmPassword ||
                     formData.newPassword.length < 8 ||
                     !hasNumber || !hasUpperCase ||
                     formData.newPassword !== formData.confirmPassword ||
                     formData.oldPassword === formData.newPassword
    
    return !hasErrors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      if (!validateForm()) {
        setIsLoading(false)
        return
      }

      // Get auth token
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
      if (!token) {
        setError('Please log in to change your password.')
        setIsLoading(false)
        return
      }

      // Call server action
      const result = await changePassword(
        {
          currentPassword: formData.oldPassword,
          newPassword: formData.newPassword
        },
        token
      )

      if (result.success) {
        setSuccess(true)
        setFormData({
          oldPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      } else {
        setError(result.message || 'Failed to change password. Please try again.')
      }
    } catch (err) {
      setError('Failed to change password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 pt-8">
        <button 
          onClick={() => window.history.back()}
          className="flex items-center text-foreground cursor-pointer"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-foreground">Change Password</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      {/* Form */}
      <div className="flex-1 px-4 py-8 max-w-sm w-full mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
              Password changed successfully!
            </div>
          )}
          
          {/* Old Password */}
          <div>
            <label htmlFor="oldPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Current password
            </label>
            <div className="relative">
              <Input 
                id="oldPassword" 
                name="oldPassword"
                type={showOldPassword ? 'text' : 'password'} 
                placeholder="Current password" 
                className="h-12 text-base pr-10 border-gray-200 dark:border-gray-700 focus:border-gray-400 dark:focus:border-gray-500"
                value={formData.oldPassword}
                onChange={handleChange}
                required
                disabled={isLoading || success}
              />
              <button
                type="button"
                aria-label={showOldPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowOldPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showOldPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {fieldErrors.oldPassword && (
              <p className="text-red-500 text-sm mt-1">{fieldErrors.oldPassword}</p>
            )}
          </div>

          {/* New Password */}
          <div>
            <label htmlFor="newPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              New password
            </label>
            <div className="relative">
              <Input 
                id="newPassword" 
                name="newPassword"
                type={showNewPassword ? 'text' : 'password'} 
                placeholder="New password" 
                className="h-12 text-base pr-10 border-gray-200 dark:border-gray-700 focus:border-gray-400 dark:focus:border-gray-500"
                value={formData.newPassword}
                onChange={handleChange}
                required
                disabled={isLoading || success}
              />
              <button
                type="button"
                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {formData.newPassword.length === 0 ? (
              <p className="text-xs text-gray-500 mt-1">
                8-20 characters. At least one number & one uppercase letter.
              </p>
            ) : formData.newPassword.length < 8 ? (
              <p className="text-xs text-red-500 mt-1">
                Min 8 symbols
              </p>
            ) : !/[A-Z]/.test(formData.newPassword) ? (
              <p className="text-xs text-red-500 mt-1">
                Should contain at least one uppercase letter
              </p>
            ) : !/\d/.test(formData.newPassword) ? (
              <p className="text-xs text-red-500 mt-1">
                Should contain at least one digit
              </p>
            ) : null}
          </div>

          {/* Confirm New Password */}
          <div>
            <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Confirm new password
            </label>
            <div className="relative">
              <Input 
                id="confirmPassword" 
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'} 
                placeholder="Confirm new password" 
                className="h-12 text-base pr-10 border-gray-200 dark:border-gray-700 focus:border-gray-400 dark:focus:border-gray-500"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={isLoading || success}
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-red-500 mt-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>
          
          <Button 
            type="submit"
            className="w-full h-12 text-base font-semibold bg-gray-600 hover:bg-gray-700 text-white"
            disabled={isLoading || success || !formData.oldPassword || !formData.newPassword || !formData.confirmPassword || formData.newPassword !== formData.confirmPassword || formData.newPassword.length < 8 || !/\d/.test(formData.newPassword) || !/[A-Z]/.test(formData.newPassword)}
          >
            {isLoading ? 'Saving...' : 'Save new password'}
          </Button>
        </form>
      </div>
    </div>
  )
}
