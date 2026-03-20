import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { signOut } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('username, tokens').eq('id', user.id).single()
    profile = data
  }

  return (
    <nav className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-slate-900">EmbodiedHub</span>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">Beta</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm text-slate-600">
                <span className="font-semibold text-slate-900">{profile?.tokens ?? 0}</span> tokens
              </span>
              <Link href="/datasets/upload">
                <Button size="sm">Upload Dataset</Button>
              </Link>
              <Link href="/dashboard" className="text-sm text-slate-600 hover:text-slate-900">
                {profile?.username ?? user.email}
              </Link>
              <form action={signOut}>
                <button type="submit" className="text-sm text-slate-400 hover:text-slate-600">Sign out</button>
              </form>
            </>
          ) : (
            <Link href="/auth">
              <Button size="sm">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
