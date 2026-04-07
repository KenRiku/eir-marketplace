'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setServerError(null)
    const result = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (result?.error) {
      setServerError('Invalid email or password. Please try again.')
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-16"
      style={{ background: 'var(--cream)' }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="font-display text-3xl font-bold" style={{ color: 'var(--gold)' }}>
              EIR
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--slate)' }}>
              Marketplace
            </span>
          </Link>
          <h1 className="font-display text-3xl font-bold mb-2" style={{ color: 'var(--navy)' }}>
            Welcome back
          </h1>
          <p className="text-sm" style={{ color: 'var(--slate)' }}>
            Sign in to your account to continue
          </p>
        </div>

        {/* Card */}
        <div
          className="bg-white rounded-2xl border p-8 shadow-sm"
          style={{ borderColor: 'var(--border)' }}
        >
          {serverError && (
            <div
              className="mb-6 p-4 rounded-lg border text-sm"
              style={{
                background: 'rgb(254 242 242)',
                borderColor: 'rgb(252 165 165)',
                color: 'rgb(185 28 28)',
              }}
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              Sign in
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm" style={{ color: 'var(--slate)' }}>
              Don&apos;t have an account?{' '}
              <Link
                href="/sign-up"
                className="font-medium hover:underline"
                style={{ color: 'var(--accent)' }}
              >
                Sign up free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
