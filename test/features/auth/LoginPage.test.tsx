import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { server } from '../../mswServer'
import { renderApp } from '../../renderApp'

it('announces a failed login', async () => {
  server.use(http.post('*/v1/auth/dev', () => HttpResponse.error()))
  renderApp('/login')

  await userEvent.type(screen.getByLabelText('Email'), 'a@example.com')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Login failed — is the backend up?')
})
