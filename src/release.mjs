import snapshot from './release.json' with { type: 'json' }
import { describe } from './latest.js'

export { repo } from './latest.js'
export const { version, release, setup, portable } = describe(snapshot)
