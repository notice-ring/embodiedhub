import { createClient } from '@/lib/supabase-server'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { notFound } from 'next/navigation'
import DownloadButton from './download-button'

const TIER_COLOR: Record<string, string> = {
  bronze: 'bg-amber-100 text-amber-800',
  silver: 'bg-slate-100 text-slate-700',
  gold: 'bg-yellow-100 text-yellow-800',
}

export default async function DatasetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: dataset } = await supabase
    .from('datasets')
    .select('*, profiles(username, affiliation)')
    .eq('id', id)
    .single()

  if (!dataset) notFound()

  const { data: { user } } = await supabase.auth.getUser()

  let userTokens = 0
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('tokens').eq('id', user.id).single()
    userTokens = profile?.tokens ?? 0
  }

  const isOwner = user?.id === dataset.user_id

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="text-3xl font-bold text-slate-900">{dataset.title}</h1>
          <span className={`text-sm px-3 py-1 rounded-full font-medium shrink-0 ${TIER_COLOR[dataset.quality_tier] ?? ''}`}>
            {dataset.quality_tier}
          </span>
        </div>
        <p className="text-slate-500">
          by <span className="font-medium text-slate-700">{(dataset.profiles as any)?.username}</span>
          {(dataset.profiles as any)?.affiliation && (
            <span className="text-slate-400"> · {(dataset.profiles as any).affiliation}</span>
          )}
          <span className="text-slate-400 ml-2">· {new Date(dataset.created_at).toLocaleDateString()}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Episodes', value: dataset.episode_count.toLocaleString() },
          { label: 'Size', value: `${dataset.size_gb} GB` },
          { label: 'Downloads', value: dataset.download_count },
          { label: 'Format', value: dataset.format },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="font-bold text-slate-900">{value}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Description */}
      <Card className="mb-4">
        <CardHeader><CardTitle className="text-base">Description</CardTitle></CardHeader>
        <CardContent>
          <p className="text-slate-700 leading-relaxed">{dataset.description}</p>
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Metadata</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-y-3 text-sm">
            <div className="text-slate-500">Robot Type</div>
            <div className="font-medium">{dataset.robot_type}</div>
            <div className="text-slate-500">Task Type</div>
            <div className="font-medium">{dataset.task_type}</div>
            <div className="text-slate-500">License</div>
            <div className="font-medium">{dataset.license}</div>
            {dataset.tags?.length > 0 && (
              <>
                <div className="text-slate-500">Tags</div>
                <div className="flex flex-wrap gap-1">
                  {dataset.tags.map((tag: string) => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Download */}
      <DownloadButton
        datasetId={id}
        isOwner={isOwner}
        isLoggedIn={!!user}
        userTokens={userTokens}
      />
    </div>
  )
}
