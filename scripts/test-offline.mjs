import 'dotenv/config'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = new URL(process.env.NEXTAUTH_URL)
assert.equal(process.env.COREFLOW_OFFLINE, '1', 'Use the offline configuration')
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname))
const browser = await chromium.launch(process.env.CHROME_BIN
  ? { executablePath: process.env.CHROME_BIN }
  : { channel: 'chrome' })
const context = await browser.newContext({
  baseURL: base.origin, serviceWorkers: 'block', viewport: { width: 1280, height: 850 },
})
const external = new Set()
const errors = []
await context.route('**/*', route => {
  const url = new URL(route.request().url())
  if (url.origin === base.origin) return route.continue()
  external.add(url.origin)
  return route.abort()
})
const page = await context.newPage()
page.setDefaultTimeout(10000)
page.on('pageerror', error => errors.push(error.message))
page.on('response', response => {
  if (response.status() >= 500) errors.push(new URL(response.url()).pathname + ' ' + response.status())
})
const button = name => page.getByRole('button', { name, exact: true })
const link = name => page.getByRole('link', { name, exact: true }).first()
async function json(path) {
  const r = await context.request.get(path, { maxRedirects: 0 })
  assert.equal(r.status(), 200, path)
  return r.json()
}
try {
  await page.goto('/')
  assert.equal((await context.request.get('/api/settings')).status(), 401)
  assert.deepEqual(Object.keys(await json('/api/auth/providers')), ['credentials'])
  await link('Get Started').click()
  await page.waitForURL(url => url.pathname === '/login')
  await page.getByText(/Local demo only/).waitFor()
  assert.equal(await button('Google').count(), 0)
  await page.getByLabel('Email address').fill('demo@example.test')
  await page.getByLabel('Password').fill('incorrect')
  await button('Sign in').click()
  await page.getByRole('alert').filter({ hasText: /invalid password/i }).waitFor()
  await page.getByLabel('Password').fill('demo-only')
  await button('Sign in').click()
  await page.waitForURL(url => url.pathname === '/dashboard')
  await page.getByText('Total Workouts', { exact: true }).first().waitFor()
  console.log('Passed local authentication, rejected invalid password and anonymous access')

  const before = (await json('/api/progress?timeframe=week')).summary
  await link('New Workout').click()
  await button('Next: Experience Level').click()
  await button('Next: Equipment & Restrictions').click()
  await page.getByLabel('Barbell', { exact: true }).uncheck()
  await page.getByLabel('Dumbbells', { exact: true }).uncheck()
  await button('Generate Workout').click()
  await page.getByRole('alert').filter({ hasText: /select equipment/i }).waitFor()
  await page.getByLabel('Cable Machine').check()
  await button('Generate Workout').click()
  await page.getByRole('alert').filter({ hasText: /no exercises match/i }).waitFor()
  assert.equal((await json('/api/progress')).summary.totalWorkouts, before.totalWorkouts)
  await page.getByLabel('Cable Machine').uncheck()
  await page.getByLabel('Dumbbells', { exact: true }).check()
  await page.getByLabel('Barbell', { exact: true }).check()
  await button('Generate Workout').click()
  await page.getByRole('heading', { name: 'Dumbbell Floor Press' }).waitFor()
  const saved = new URL(page.url()).pathname
  assert.match(saved, /^\/dashboard\/workouts\/(?!new$)[\w-]+$/)
  await page.reload()
  await page.getByRole('heading', { name: 'Barbell Row', exact: true }).waitFor()
  assert.equal(await page.getByText('4 sets × 8 reps', { exact: true }).count(), 3)
  assert.doesNotMatch(await page.locator('main').innerText(), /\d+ lbs|Barbell Bench Press/)
  await link('Back to Workouts').click()
  await page.locator('a[href="' + saved + '"]').waitFor()
  console.log('Passed validation, generation and saved workout reload', saved)

  await link('Progress').click()
  await page.getByRole('heading', { name: 'Progress Tracking' }).waitFor()
  const after = (await json('/api/progress')).summary
  assert.equal(after.totalWorkouts, before.totalWorkouts + 1)
  assert.equal(after.totalDuration, before.totalDuration + 45)
  assert.equal(await page.getByText('Total Workouts', { exact: true }).locator('..').locator('p').first().innerText(), String(after.totalWorkouts))
  for (const period of ['month', 'year']) {
    const received = page.waitForResponse(res => res.url().endsWith('/api/progress?timeframe=' + period))
    await page.locator('main select').selectOption(period)
    assert.equal((await received).status(), 200)
    await page.getByRole('heading', { name: 'Overview' }).waitFor()
  }
  await page.getByRole('tab', { name: 'Workout Types' }).click()
  await page.locator('main .recharts-pie').waitFor()
  console.log('Passed progress totals, time filters and charts')

  await button('Open user menu').click()
  await page.locator('nav button').filter({ hasText: 'Sign out' }).locator('..').getByText('Settings').click()
  const name = page.getByLabel('Name', { exact: true })
  const original = await json('/api/settings')
  assert(!('password' in original))
  const edited = original.name === 'Demo Athlete' ? 'Demo Runner' : 'Demo Athlete'
  await name.fill(edited)
  await button('Save Changes').click()
  await page.getByText('Settings saved successfully').first().waitFor()
  await page.reload()
  assert.equal(await name.inputValue(), edited)
  await name.fill(original.name)
  await button('Save Changes').click()
  await page.getByText('Settings saved successfully').first().waitFor()
  assert.equal((await json('/api/settings')).name, original.name)
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/dashboard', '/dashboard/workouts', saved, '/dashboard/progress', '/dashboard/settings']) {
    await page.goto(path)
    if (path.endsWith('settings')) await name.waitFor()
    if (path.endsWith('progress')) await page.getByRole('heading', { name: 'Progress Tracking' }).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, path)
  }
  console.log('Passed five phone-width layout checks')
  await button('Open user menu').click()
  await button('Sign out').click()
  await page.waitForURL(base.origin + '/')
  assert.equal((await context.request.get('/api/progress')).status(), 401)
  assert.deepEqual([...external], [])
  assert.deepEqual(errors, [])
  console.log('Passed profile persistence and sign-out. Zero external browser requests or page errors.')
} catch (error) {
  console.error('Failure at', new URL(page.url()).pathname, [...external], errors)
  throw error
} finally {
  await browser.close()
}
