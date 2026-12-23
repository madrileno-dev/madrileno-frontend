import addonA11y from '@storybook/addon-a11y'
import { definePreview, type Decorator } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { LocaleProvider } from '../src/i18n/LocaleProvider'
import '../src/styles/tailwind.css'

const withTheme: Decorator = (Story, { globals }) => {
  document.documentElement.classList.toggle('dark', globals.theme === 'dark')
  return <Story />
}

const withProviders: Decorator = (Story) => (
  <LocaleProvider>
    <MemoryRouter>
      <Story />
    </MemoryRouter>
  </LocaleProvider>
)

export default definePreview({
  addons: [addonA11y()],
  decorators: [withTheme, withProviders],
  parameters: { a11y: { test: 'error' } },
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: ['light', 'dark'],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
})
