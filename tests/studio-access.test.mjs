import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasOwnerOnlyStudioConfig } from '../server/utils/studio-access.ts'

const configured = {
  NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID: 'test-application-id',
  NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET: 'test-application-secret',
  NUXT_STUDIO_AUTH_SESSION_SECRET: 'x'.repeat(32),
  NUXT_STUDIO_AUTH_GITHUB_MODERATORS: 'owner+portfolio@example.com',
}

test('accepts an independently keyed session and one exact owner email', () => {
  assert.equal(hasOwnerOnlyStudioConfig(configured), true)
})

for (const key of Object.keys(configured)) {
  test(`requires a nonblank ${key}`, () => {
    for (const value of [undefined, '', '   ']) {
      assert.equal(hasOwnerOnlyStudioConfig({ ...configured, [key]: value }), false)
    }
  })
}

test('rejects short or reused session keys', () => {
  const key = configured.NUXT_STUDIO_AUTH_SESSION_SECRET
  assert.equal(hasOwnerOnlyStudioConfig({ ...configured, NUXT_STUDIO_AUTH_SESSION_SECRET: key.slice(1) }), false)
  assert.equal(hasOwnerOnlyStudioConfig({ ...configured, NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET: key }), false)
})

test('rejects multiple moderators and values that are not a single exact email', () => {
  for (const moderators of ['one@example.com,two@example.com', 'one@example.com;two@example.com',
    'owner', ' owner@example.com ', 'owner@example.com\n', '*', '*@example.com', 'owner@example..com']) {
    assert.equal(hasOwnerOnlyStudioConfig({ ...configured, NUXT_STUDIO_AUTH_GITHUB_MODERATORS: moderators }), false)
  }
})
