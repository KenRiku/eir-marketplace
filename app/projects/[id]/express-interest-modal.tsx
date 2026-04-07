'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  projectId: string
}

export function ExpressInterestModal({ projectId }: Props) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/projects/${projectId}/express`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })

      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? 'Failed to express interest.')
        return
      }

      setSuccess(true)
      setOpen(false)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div
        className="p-3 rounded-lg text-sm text-center font-medium"
        style={{ background: 'var(--accent-pale)', color: 'var(--accent)' }}
      >
        ✓ Interest expressed successfully!
      </div>
    )
  }

  return (
    <>
      <Button
        variant="accent"
        size="md"
        className="w-full"
        onClick={() => setOpen(true)}
      >
        Express Interest
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl"
            style={{ background: 'white', borderColor: 'var(--border)' }}
          >
            <h3 className="font-display text-xl font-bold mb-2" style={{ color: 'var(--navy)' }}>
              Express Interest
            </h3>
            <p className="text-sm mb-5" style={{ color: 'var(--slate)' }}>
              Tell the company why you&apos;re a great fit for this project.
            </p>

            {error && (
              <div
                className="mb-4 p-3 rounded-lg border text-sm"
                style={{ background: 'rgb(254 242 242)', borderColor: 'rgb(252 165 165)', color: 'rgb(185 28 28)' }}
              >
                {error}
              </div>
            )}

            <Textarea
              label="Message (optional)"
              placeholder="Describe why you're excited about this opportunity and what you bring to the table..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[120px] mb-5"
            />

            <div className="flex gap-3 justify-end">
              <Button variant="ghost" size="md" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="accent"
                size="md"
                loading={loading}
                onClick={handleSubmit}
              >
                Submit Expression
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
