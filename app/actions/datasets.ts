'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const UPLOAD_TOKEN_REWARD = 50
const DOWNLOAD_COST = 10
const DOWNLOAD_REWARD = 5

export async function uploadDataset(_: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Login required' }

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const robot_type = formData.get('robot_type') as string
  const task_type = formData.get('task_type') as string
  const episode_count = parseInt(formData.get('episode_count') as string)
  const size_gb = parseFloat(formData.get('size_gb') as string)
  const format = formData.get('format') as string
  const license = formData.get('license') as string
  const tagsRaw = formData.get('tags') as string
  const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : []

  if (episode_count < 10) return { error: 'Minimum 10 episodes required (Bronze tier)' }

  const { data: dataset, error } = await supabase
    .from('datasets')
    .insert({ user_id: user.id, title, description, robot_type, task_type, episode_count, size_gb, format, license, tags })
    .select()
    .single()

  if (error) return { error: error.message }

  // Give upload reward tokens
  await supabase.from('transactions').insert({
    user_id: user.id,
    dataset_id: dataset.id,
    type: 'upload_reward',
    amount: UPLOAD_TOKEN_REWARD,
  })

  await supabase
    .from('profiles')
    .update({ tokens: supabase.rpc('increment', { x: UPLOAD_TOKEN_REWARD }) })
    .eq('id', user.id)

  // Simpler token update
  const { data: profile } = await supabase.from('profiles').select('tokens').eq('id', user.id).single()
  if (profile) {
    await supabase.from('profiles').update({ tokens: profile.tokens + UPLOAD_TOKEN_REWARD }).eq('id', user.id)
  }

  revalidatePath('/')
  redirect(`/datasets/${dataset.id}`)
}

export async function downloadDataset(datasetId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Login required' }

  const { data: profile } = await supabase.from('profiles').select('tokens').eq('id', user.id).single()
  if (!profile || profile.tokens < DOWNLOAD_COST) return { error: 'Not enough tokens. Purchase more tokens.' }

  const { data: dataset } = await supabase.from('datasets').select('user_id').eq('id', datasetId).single()
  if (!dataset) return { error: 'Dataset not found' }

  // Deduct tokens from downloader
  await supabase.from('profiles').update({ tokens: profile.tokens - DOWNLOAD_COST }).eq('id', user.id)
  await supabase.from('transactions').insert({ user_id: user.id, dataset_id: datasetId, type: 'download_cost', amount: -DOWNLOAD_COST })

  // Reward uploader
  if (dataset.user_id !== user.id) {
    const { data: uploaderProfile } = await supabase.from('profiles').select('tokens').eq('id', dataset.user_id).single()
    if (uploaderProfile) {
      await supabase.from('profiles').update({ tokens: uploaderProfile.tokens + DOWNLOAD_REWARD }).eq('id', dataset.user_id)
      await supabase.from('transactions').insert({ user_id: dataset.user_id, dataset_id: datasetId, type: 'download_reward', amount: DOWNLOAD_REWARD })
    }
  }

  // Increment download count
  await supabase.rpc('increment_download_count', { dataset_id: datasetId })

  revalidatePath(`/datasets/${datasetId}`)
  return { success: true }
}
