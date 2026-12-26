/**
 * @fileoverview Public API: a change here is a change for users, so it must show up in review.
 */
import { expect, it } from 'vitest'
import * as pkg from '../src'
import * as zod from '../src/zod'

it('exports only what is listed in the snapshot', () => {
  const messages = Object.values(pkg).flatMap((v) => (typeof v === 'object' && 'message' in v ? [v.message] : []))
  expect({ main: Object.keys(pkg).sort(), zod: Object.keys(zod).sort(), messages }).toMatchSnapshot()
})
