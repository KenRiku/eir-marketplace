'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['FOUNDER', 'CORPORATE'], { error: 'Please select a role' }),
  companyName: z.string().optional(),
}).refine(
  (data) => data.role !== 'CORPORATE' || (data.companyName && data.companyName.length > 0),
  { message: 'Company name is required for corporate accounts', path: ['companyName'] }
)

type SignUpForm = z.infer<typeof signUpSchema>

export default function SignUpPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { role: 'FOUNDER' },
  })

  const selectedRole = watch('role')

  const onSubmit = async (data: SignUpForm) => {
    setServerError(null)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    const json = await res.json()

    if (!res.ok) {
      setServerError(json.error || 'Registration failed. Please try again.')
      return
    }

    // Auto-login after registration
    const result = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (result?.error) {
      setServerError('Account created but login failed. Please sign in manually.')
      router.push('/login')
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-16"
      style={{ background: 'var(--cream)' }}
    >
      <div className="w-full max-w-lg">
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
            Create your account
          </h1>
          <p className="text-sm" style={{ color: 'var(--slate)' }}>
            Join the marketplace and get started today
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
            {/* Role Selection */}
            <div>
              <p className="text-sm font-medium mb-3" style={{ color: 'var(--navy)' }}>
                I am...
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'FOUNDER', label: "I'm a Founder", icon: '🚀' },
                  { value: 'CORPORATE', label: "I'm from a Company", icon: '🏢' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setValue('role', option.value as 'FOUNDER' | 'CORPORATE')}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedRole === option.value
                        ? 'border-[var(--accent)] bg-[var(--accent-pale)]'
                        : 'border-[var(--border)] hover:border-[var(--border-dark)]'
                    }`}
                  >
                    <div className="text-2xl mb-1">{option.icon}</div>
                    <div
                      className="text-sm font-medium"
                      style={{
                        color: selectedRole === option.value ? 'var(--accent)' : 'var(--navy)',
                      }}
                    >
                      {option.label}
                    </div>
                  </button>
                ))}
              </div>
              {errors.role && (
                <p className="text-xs text-red-500 mt-1">{errors.role.message}</p>
              )}
            </div>

            <Input
              label="Full name"
              type="text"
              placeholder="Jane Smith"
              error={errors.name?.message}
              {...register('name')}
            />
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
              placeholder="At least 8 characters"
              error={errors.password?.message}
              {...register('password')}
            />

            {selectedRole === 'CORPORATE' && (
              <Input
                label="Company name"
                type="text"
                placeholder="Acme Corporation"
                error={errors.companyName?.message}
                {...register('companyName')}
              />
            )}

            <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
              Create account
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm" style={{ color: 'var(--slate)' }}>
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-medium hover:underline"
                style={{ color: 'var(--accent)' }}
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
