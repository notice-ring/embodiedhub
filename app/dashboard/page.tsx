import { createClient } from '@/lib/supabase-server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const [{ data: profile }, { data: datasets }, { data: transactions }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('datasets').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
  ])

  const totalDownloads = datasets?.reduce((s, d) => s + d.download_count, 0) ?? 0

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard</h1>

      {/* Profile Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-slate-900">{profile?.tokens ?? 0}</div>
            <div className="text-sm text-slate-500 mt-1">Token Balance</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-slate-900">{datasets?.length ?? 0}</div>
            <div className="text-sm text-slate-500 mt-1">Datasets Uploaded</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-slate-900">{totalDownloads}</div>
            <div className="text-sm text-slate-500 mt-1">Total Downloads</div>
          </CardContent>
        </Card>
      </div>

      {/* My Datasets */}
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>My Datasets</CardTitle>
          <Link href="/datasets/upload" className="text-sm text-slate-500 hover:text-slate-900">
            + Upload new
          </Link>
        </CardHeader>
        <CardContent>
          {!datasets || datasets.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">No datasets yet. Upload your first dataset!</p>
          ) : (
            <div className="space-y-3">
              {datasets.map((dataset) => (
                <Link key={dataset.id} href={`/datasets/${dataset.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-slate-50 transition-colors">
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{dataset.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{dataset.episode_count} episodes · {dataset.size_gb}GB · {dataset.download_count} downloads</p>
                    </div>
                    <Badge variant="outline" className="text-xs">{dataset.quality_tier}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader><CardTitle>Token History</CardTitle></CardHeader>
        <CardContent>
          {!transactions || transactions.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">No transactions yet</p>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                  <div>
                    <span className="font-medium text-slate-700">
                      {tx.type === 'upload_reward' && 'Upload reward'}
                      {tx.type === 'download_reward' && 'Download reward'}
                      {tx.type === 'download_cost' && 'Dataset download'}
                    </span>
                    <span className="text-xs text-slate-400 ml-2">{new Date(tx.created_at).toLocaleDateString()}</span>
                  </div>
                  <span className={`font-semibold ${tx.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount} tokens
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
