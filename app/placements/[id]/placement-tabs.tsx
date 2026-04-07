'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'

interface Milestone {
  id: string
  title: string
  description: string | null
  dueDate: Date | null
  status: string
}

interface Update {
  id: string
  content: string
  createdAt: Date
  author: { name: string | null }
}

interface Document {
  id: string
  filename: string
  fileUrl: string
  createdAt: Date
  uploader: { name: string | null }
}

interface PlacementData {
  id: string
  status: string
  startDate: Date | null
  endDate: Date | null
  monthlyRate: number | null
  projectBrief: {
    title: string
    description: string
    timelineMonths: number | null
    budgetMin: number | null
    budgetMax: number | null
    companyProfile: { companyName: string } | null
  }
  founderProfile: {
    headline: string | null
    sectors: string[]
    user: { name: string | null } | null
  }
  milestones: Milestone[]
  updates: Update[]
  documents: Document[]
}

interface Props {
  placement: PlacementData
  placementId: string
  activeTab: string
  userId: string
}

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'updates', label: 'Updates' },
  { id: 'documents', label: 'Documents' },
]

export function PlacementTabs({ placement, placementId, activeTab: initialTab, userId }: Props) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(initialTab)
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [milestoneDesc, setMilestoneDesc] = useState('')
  const [milestoneDue, setMilestoneDue] = useState('')
  const [updateContent, setUpdateContent] = useState('')
  const [saving, setSaving] = useState(false)

  const handleAddMilestone = async () => {
    if (!milestoneTitle.trim()) return
    setSaving(true)
    try {
      await fetch(`/api/placements/${placementId}/milestones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: milestoneTitle,
          description: milestoneDesc,
          dueDate: milestoneDue || undefined,
        }),
      })
      setMilestoneTitle('')
      setMilestoneDesc('')
      setMilestoneDue('')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleMilestoneStatus = async (milestoneId: string, status: string) => {
    await fetch(`/api/milestones/${milestoneId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    router.refresh()
  }

  const handleAddUpdate = async () => {
    if (!updateContent.trim()) return
    setSaving(true)
    try {
      await fetch(`/api/placements/${placementId}/updates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: updateContent }),
      })
      setUpdateContent('')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const milestoneStatusCycle: Record<string, string> = {
    TODO: 'IN_PROGRESS',
    IN_PROGRESS: 'DONE',
    DONE: 'TODO',
  }

  return (
    <div>
      {/* Tab Nav */}
      <div className="flex gap-1 border-b border-[var(--border)] mb-8 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap -mb-px cursor-pointer ${
              activeTab === tab.id
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-transparent text-[var(--slate)] hover:text-[var(--navy)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Company</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                  {placement.projectBrief.companyProfile?.companyName}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Project</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                  {placement.projectBrief.title}
                </p>
              </div>
              {placement.projectBrief.timelineMonths && (
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Timeline</p>
                  <p className="text-sm" style={{ color: 'var(--navy)' }}>
                    {placement.projectBrief.timelineMonths} months
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: 'var(--slate-light)' }}>Status</p>
                <Badge variant={placement.status === 'ACTIVE' ? 'success' : placement.status === 'COMPLETED' ? 'navy' : 'danger'}>
                  {placement.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>EIR Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Founder</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                  {placement.founderProfile.user?.name}
                </p>
              </div>
              {placement.founderProfile.headline && (
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Headline</p>
                  <p className="text-sm" style={{ color: 'var(--slate)' }}>
                    {placement.founderProfile.headline}
                  </p>
                </div>
              )}
              {placement.monthlyRate && (
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Monthly Rate</p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>
                    ${placement.monthlyRate.toLocaleString()}/mo
                  </p>
                </div>
              )}
              {placement.startDate && (
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--slate-light)' }}>Start Date</p>
                  <p className="text-sm" style={{ color: 'var(--navy)' }}>
                    {new Date(placement.startDate).toLocaleDateString()}
                  </p>
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {placement.founderProfile.sectors.map((s) => (
                  <Badge key={s} variant="accent">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Milestones Tab */}
      {activeTab === 'milestones' && (
        <div className="space-y-6">
          {/* Add milestone form */}
          <Card>
            <CardHeader>
              <CardTitle>Add Milestone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  label="Title"
                  placeholder="e.g., Complete initial market analysis"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                />
                <Textarea
                  label="Description (optional)"
                  placeholder="Describe the milestone in detail..."
                  value={milestoneDesc}
                  onChange={(e) => setMilestoneDesc(e.target.value)}
                  className="min-h-[80px]"
                />
                <Input
                  label="Due Date (optional)"
                  type="date"
                  value={milestoneDue}
                  onChange={(e) => setMilestoneDue(e.target.value)}
                />
                <Button
                  variant="accent"
                  size="sm"
                  loading={saving}
                  onClick={handleAddMilestone}
                >
                  Add Milestone
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Milestone list */}
          {placement.milestones.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm" style={{ color: 'var(--slate-light)' }}>No milestones yet. Add one above.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {placement.milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="flex items-start gap-4 p-5 rounded-xl border"
                  style={{ borderColor: 'var(--border)', background: 'white' }}
                >
                  <button
                    onClick={() => handleMilestoneStatus(milestone.id, milestoneStatusCycle[milestone.status])}
                    className="mt-0.5 flex-shrink-0 cursor-pointer"
                    title="Click to change status"
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        milestone.status === 'DONE'
                          ? 'border-[var(--accent)] bg-[var(--accent)]'
                          : milestone.status === 'IN_PROGRESS'
                          ? 'border-[var(--gold)] bg-amber-50'
                          : 'border-[var(--border-dark)]'
                      }`}
                    >
                      {milestone.status === 'DONE' && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p
                        className={`font-medium text-sm ${milestone.status === 'DONE' ? 'line-through' : ''}`}
                        style={{ color: 'var(--navy)' }}
                      >
                        {milestone.title}
                      </p>
                      <Badge
                        variant={milestone.status === 'DONE' ? 'success' : milestone.status === 'IN_PROGRESS' ? 'warning' : 'default'}
                      >
                        {milestone.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    {milestone.description && (
                      <p className="text-xs" style={{ color: 'var(--slate)' }}>{milestone.description}</p>
                    )}
                    {milestone.dueDate && (
                      <p className="text-xs mt-1" style={{ color: 'var(--slate-light)' }}>
                        Due {new Date(milestone.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Updates Tab */}
      {activeTab === 'updates' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Post Update</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                label="Update"
                placeholder="Share progress, blockers, or anything relevant to the engagement..."
                value={updateContent}
                onChange={(e) => setUpdateContent(e.target.value)}
                className="min-h-[120px] mb-4"
              />
              <Button variant="accent" size="sm" loading={saving} onClick={handleAddUpdate}>
                Post Update
              </Button>
            </CardContent>
          </Card>

          {placement.updates.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm" style={{ color: 'var(--slate-light)' }}>No updates yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {placement.updates.map((update) => (
                <div
                  key={update.id}
                  className="p-5 rounded-xl border"
                  style={{ borderColor: 'var(--border)', background: 'white' }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold"
                      style={{ background: 'var(--navy)', color: 'var(--gold)' }}
                    >
                      {update.author.name?.charAt(0).toUpperCase() ?? '?'}
                    </div>
                    <span className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                      {update.author.name}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--slate-light)' }}>
                      {new Date(update.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--slate)' }}>
                    {update.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="border-2 border-dashed rounded-xl p-8 text-center"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="text-3xl mb-3">📎</div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--navy)' }}>
                  Upload documents
                </p>
                <p className="text-xs mb-4" style={{ color: 'var(--slate-light)' }}>
                  SOWs, deliverables, reports, and more
                </p>
                <Button variant="outline" size="sm" disabled>
                  Choose File (Coming Soon)
                </Button>
              </div>
            </CardContent>
          </Card>

          {placement.documents.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm" style={{ color: 'var(--slate-light)' }}>No documents uploaded yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {placement.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 p-4 rounded-xl border"
                  style={{ borderColor: 'var(--border)', background: 'white' }}
                >
                  <div className="text-xl">📄</div>
                  <div className="flex-1">
                    <p className="text-sm font-medium" style={{ color: 'var(--navy)' }}>{doc.filename}</p>
                    <p className="text-xs" style={{ color: 'var(--slate-light)' }}>
                      Uploaded by {doc.uploader.name} on {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm">Download</Button>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
