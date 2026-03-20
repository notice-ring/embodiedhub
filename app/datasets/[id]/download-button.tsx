'use client'

import { useActionState } from 'react'
import { downloadDataset } from '@/app/actions/datasets'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function DownloadButton({
  datasetId,
  isOwner,
  isLoggedIn,
  userTokens,
}: {
  datasetId: string
  isOwner: boolean
  isLoggedIn: boolean
  userTokens: number
}) {
  const downloadAction = downloadDataset.bind(null, datasetId)
  const [state, action, pending] = useActionState(downloadAction, undefined)

  if (!isLoggedIn) {
    return (
      <div className="border rounded-lg p-4 bg-slate-50 text-center">
        <p className="text-slate-600 mb-3">Sign in to download this dataset (costs 10 tokens)</p>
        <Link href="/auth">
          <Button>Sign In to Download</Button>
        </Link>
      </div>
    )
  }

  if (isOwner) {
    return (
      <div className="border rounded-lg p-4 bg-green-50 border-green-200 text-center">
        <p className="text-green-700 font-medium">This is your dataset</p>
        <p className="text-sm text-green-600 mt-1">You earn 5 tokens each time someone downloads it</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg p-4 bg-slate-50">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-medium text-slate-900">Download Dataset</p>
          <p className="text-sm text-slate-500">Your balance: <span className="font-semibold">{userTokens} tokens</span></p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500">Cost</p>
          <p className="font-bold text-slate-900">10 tokens</p>
        </div>
      </div>
      {state?.error && <p className="text-sm text-red-500 mb-2">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600 mb-2">Download started! Check your data.</p>}
      <form action={action}>
        <Button type="submit" className="w-full" disabled={pending || userTokens < 10}>
          {pending ? 'Processing...' : userTokens < 10 ? 'Not enough tokens' : 'Download (10 tokens)'}
        </Button>
      </form>
      {userTokens < 10 && (
        <p className="text-xs text-slate-400 mt-2 text-center">Upload a dataset to earn free tokens</p>
      )}
    </div>
  )
}
