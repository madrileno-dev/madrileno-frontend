import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useTranslations } from 'use-intl'
import { z } from 'zod'
import { client } from '@/api/orpc'
import { problemFrom, type Problem } from '@/api/problem'
import { tokenStore } from '@/features/auth/tokenStore'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

interface LoginForm {
  email: string
}

export function LoginPage() {
  const t = useTranslations('login')
  const navigate = useNavigate()
  const [problem, setProblem] = useState<Problem | null>(null)
  const loginSchema = z.object({ email: z.string().email(t('emailInvalid')) })
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit(async ({ email }) => {
    setProblem(null)
    try {
      const res = await client.v1.auth.dev.post({ body: { email } })
      tokenStore.set({ jwt: res.jwt, refreshToken: res.refreshToken, email })
      void navigate('/')
    } catch (error) {
      setProblem(
        problemFrom(error) ?? {
          type: 'unknown',
          status: 0,
          title: t('failed'),
        },
      )
    }
  })

  return (
    <section className="mx-auto flex max-w-sm flex-col gap-6 py-12">
      <title>{t('pageTitle')}</title>
      <PageHeader
        title={t('heading')}
        description={t.rich('hint', { code: (chunks) => <code>{chunks}</code> })}
      />

      <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
        <Field data-invalid={errors.email !== undefined}>
          <FieldLabel htmlFor="email">{t('emailLabel')}</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={errors.email !== undefined}
            {...register('email')}
          />
          {errors.email && <FieldError>{errors.email.message}</FieldError>}
        </Field>

        {problem && (
          <FieldError>
            {problem.title}
            {problem.detail != null ? ` — ${problem.detail}` : ''}
          </FieldError>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>
    </section>
  )
}
