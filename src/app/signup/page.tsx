"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth/context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { FaGoogle, FaApple, FaFacebook, FaEnvelope } from 'react-icons/fa'

export const dynamic = 'force-dynamic'

type OAuthProvider = 'google' | 'apple' | 'facebook'

export default function SignupPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [message, setMessage] = useState("")
  const router = useRouter()
  const { signUp, signInWithOAuth } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setMessage("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    setLoading(true)

    const { error } = await signUp(email, password)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setMessage("Check your email for a confirmation link.")
    }
  }

  const handleOAuthSignUp = async (provider: OAuthProvider) => {
    setOauthLoading(provider)
    setError("")

    const { error } = await signInWithOAuth(provider)

    if (error) {
      setError(error.message)
    }
    setOauthLoading(null)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
          <CardDescription className="text-center">
            Start tracking your expenses today
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
                {error}
              </div>
            )}
            {message && (
              <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
                {message}
              </div>
            )}

            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOAuthSignUp('google')}
                disabled={oauthLoading !== null || message !== ""}
                className="w-full justify-start gap-3 h-12"
              >
                <FaGoogle className="w-5 h-5 text-red-500" />
                Continue with Google
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleOAuthSignUp('apple')}
                disabled={oauthLoading !== null || message !== ""}
                className="w-full justify-start gap-3 h-12"
              >
                <FaApple className="w-5 h-5" />
                Continue with Apple
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleOAuthSignUp('facebook')}
                disabled={oauthLoading !== null || message !== ""}
                className="w-full justify-start gap-3 h-12"
              >
                <FaFacebook className="w-5 h-5 text-blue-600" />
                Continue with Facebook
              </Button>
            </div>

            {!showPasswordForm ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowPasswordForm(true)}
                disabled={message !== ""}
                className="w-full"
              >
                <FaEnvelope className="w-4 h-4 mr-2" />
                Sign up with email
              </Button>
            ) : (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">Or continue with email</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading || message !== ""}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">
                    Password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading || message !== ""}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirm Password
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading || message !== ""}
                  />
                </div>
              </>
            )}
          </CardContent>
          {showPasswordForm && (
            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={loading || message !== ""}>
                {loading ? "Creating account..." : "Create account"}
              </Button>
            </CardFooter>
          )}
        </form>
        {!showPasswordForm && (
          <CardFooter className="flex flex-col space-y-2">
            <p className="text-sm text-center text-gray-600">
              Already have an account?{" "}
              <Link href="/login" className="text-blue-600 hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
