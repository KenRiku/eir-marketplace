'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface Props {
  profileId: string
}

export function AdminApproveButton({ profileId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleApprove = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/founders/${profileId}/approve`, {
        method: 'POST',
      })
      if (res.ok) {
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button variant="accent" size="sm" loading={loading} onClick={handleApprove}>
      Approve
    </Button>
  )
}
