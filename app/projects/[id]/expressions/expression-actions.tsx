'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface Props {
  expressionId: string
  projectId: string
}

export function ExpressionActions({ expressionId, projectId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<'accept' | 'decline' | null>(null)

  const handleAction = async (action: 'accept' | 'decline') => {
    setLoading(action)
    try {
      const res = await fetch(`/api/expressions/${expressionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })

      if (res.ok) {
        router.refresh()
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        variant="destructive"
        size="sm"
        loading={loading === 'decline'}
        onClick={() => handleAction('decline')}
      >
        Decline
      </Button>
      <Button
        variant="accent"
        size="sm"
        loading={loading === 'accept'}
        onClick={() => handleAction('accept')}
      >
        Accept
      </Button>
    </div>
  )
}
