'use client'

import { useActionState } from 'react'
import { uploadDataset } from '@/app/actions/datasets'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const ROBOT_TYPES = ['Franka Panda', 'UR5', 'Kuka iiwa', 'Boston Dynamics Spot', 'Unitree H1', 'Toyota HSR', 'Fetch', 'Other']
const TASK_TYPES = ['Pick and Place', 'Manipulation', 'Navigation', 'Bimanual', 'Dexterous Hand', 'Mobile Manipulation', 'Other']
const FORMATS = ['RLDS', 'HDF5', 'LeRobot', 'ROS Bag', 'Other']
const LICENSES = ['CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC 4.0', 'MIT', 'Apache 2.0']

export default function UploadPage() {
  const [state, action, pending] = useActionState(uploadDataset, undefined)

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Upload Dataset</h1>
        <p className="text-slate-500 mt-1">Share your robot data and earn <span className="font-semibold text-slate-700">50 tokens</span> on upload</p>
      </div>

      <Card className="mb-4 bg-amber-50 border-amber-200">
        <CardContent className="pt-4 pb-3">
          <p className="text-sm text-amber-800">
            <span className="font-semibold">Bronze tier requirements:</span> Minimum 10 episodes, valid format, required metadata. All uploads start at Bronze tier.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dataset Information</CardTitle>
          <CardDescription>Provide metadata so others can find and use your dataset</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-5">
            <div className="space-y-1">
              <Label htmlFor="title">Dataset Title *</Label>
              <Input id="title" name="title" placeholder="e.g. Franka Pick-and-Place Kitchen Tasks" required />
            </div>

            <div className="space-y-1">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe the task, environment, data collection method, and any relevant details..."
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="robot_type">Robot Type *</Label>
                <select
                  id="robot_type"
                  name="robot_type"
                  required
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  <option value="">Select robot...</option>
                  {ROBOT_TYPES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="task_type">Task Type *</Label>
                <select
                  id="task_type"
                  name="task_type"
                  required
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  <option value="">Select task...</option>
                  {TASK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="episode_count">Episode Count * (min. 10)</Label>
                <Input id="episode_count" name="episode_count" type="number" min={10} placeholder="e.g. 200" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="size_gb">Dataset Size (GB) *</Label>
                <Input id="size_gb" name="size_gb" type="number" step="any" min={0.01} placeholder="e.g. 12.5" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="format">Data Format</Label>
                <select
                  id="format"
                  name="format"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  {FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="license">License</Label>
                <select
                  id="license"
                  name="license"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  {LICENSES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input id="tags" name="tags" placeholder="e.g. grasping, kitchen, RGB-D, teleoperation" />
            </div>

            {state?.error && (
              <p className="text-sm text-red-500">{state.error}</p>
            )}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? 'Uploading...' : 'Upload Dataset (+50 tokens)'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
