'use client'

import { useState, useActionState } from 'react'
import { signIn, signUp } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [signInState, signInAction, signInPending] = useActionState(signIn, undefined)
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, undefined)

  return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </CardTitle>
          <CardDescription>
            {mode === 'signin'
              ? 'Welcome back to EmbodiedHub'
              : 'Join EmbodiedHub and start sharing robot data'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mode === 'signup' ? (
            <form action={signUpAction} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="username">Username</Label>
                <Input id="username" name="username" placeholder="your_lab" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="you@university.edu" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required minLength={6} />
              </div>
              {signUpState?.error && (
                <p className="text-sm text-red-500">{signUpState.error}</p>
              )}
              <Button type="submit" className="w-full" disabled={signUpPending}>
                {signUpPending ? 'Creating account...' : 'Create Account'}
              </Button>
              <p className="text-xs text-slate-500 text-center">
                New accounts start with 100 free tokens
              </p>
            </form>
          ) : (
            <form action={signInAction} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="you@university.edu" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
              </div>
              {signInState?.error && (
                <p className="text-sm text-red-500">{signInState.error}</p>
              )}
              <Button type="submit" className="w-full" disabled={signInPending}>
                {signInPending ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          )}

          <div className="mt-4 text-center text-sm text-slate-500">
            {mode === 'signin' ? (
              <>No account?{' '}
                <button onClick={() => setMode('signup')} className="text-slate-900 font-medium hover:underline">
                  Sign up
                </button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => setMode('signin')} className="text-slate-900 font-medium hover:underline">
                  Sign in
                </button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
