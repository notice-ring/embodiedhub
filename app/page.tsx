import { createClient } from '@/lib/supabase-server'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

const TIER_COLOR: Record<string, string> = {
  bronze: 'bg-amber-100 text-amber-800',
  silver: 'bg-slate-100 text-slate-700',
  gold: 'bg-yellow-100 text-yellow-800',
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; robot?: string; task?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('datasets')
    .select('*, profiles(username)')
    .order('created_at', { ascending: false })

  if (params.q) query = query.ilike('title', `%${params.q}%`)
  if (params.robot) query = query.eq('robot_type', params.robot)
  if (params.task) query = query.eq('task_type', params.task)

  const { data: datasets } = await query

  return (
    <div>
      {/* Hero */}
      <div className="text-center py-12 mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-3">
          Robot Dataset Marketplace
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Share robot learning datasets from your lab, earn tokens, and contribute to the next Robot Foundation Model.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Datasets', value: datasets?.length ?? 0 },
          { label: 'Total Episodes', value: datasets?.reduce((s, d) => s + d.episode_count, 0) ?? 0 },
          { label: 'Total Size (GB)', value: datasets?.reduce((s, d) => s + Number(d.size_gb), 0).toFixed(1) ?? '0' },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-slate-900">{value.toLocaleString()}</div>
              <div className="text-sm text-slate-500 mt-1">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search & Filter */}
      <form className="flex gap-2 mb-6">
        <input
          name="q"
          defaultValue={params.q}
          placeholder="Search datasets..."
          className="flex-1 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
        <input
          name="robot"
          defaultValue={params.robot}
          placeholder="Robot type"
          className="border rounded-md px-3 py-2 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
        <input
          name="task"
          defaultValue={params.task}
          placeholder="Task type"
          className="border rounded-md px-3 py-2 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
        <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-md text-sm hover:bg-slate-700">
          Search
        </button>
      </form>

      {/* Dataset Grid */}
      {!datasets || datasets.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-lg mb-2">No datasets yet</p>
          <p className="text-sm">Be the first to upload your robot data!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {datasets.map((dataset) => (
            <Link key={dataset.id} href={`/datasets/${dataset.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-snug">{dataset.title}</CardTitle>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${TIER_COLOR[dataset.quality_tier] ?? ''}`}>
                      {dataset.quality_tier}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">by {(dataset.profiles as any)?.username ?? 'unknown'}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">{dataset.description}</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    <Badge variant="outline" className="text-xs">{dataset.robot_type}</Badge>
                    <Badge variant="outline" className="text-xs">{dataset.task_type}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-500 border-t pt-3">
                    <div>
                      <div className="font-semibold text-slate-700">{dataset.episode_count}</div>
                      <div>episodes</div>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-700">{dataset.size_gb}GB</div>
                      <div>size</div>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-700">{dataset.download_count}</div>
                      <div>downloads</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
