#!/usr/bin/env node
/**
 * Nextra 4.6 validates docs theme props with Zod, then renders `children`
 * from the component props rather than from the parsed object. Zod 4.6
 * rejects a missing required key before a custom check can accept it, so
 * static generation throws on every page. Treat `children` as optional in
 * the runtime schema until Nextra ships a release that matches Zod 4.6.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const schemaPath = 'node_modules/nextra-theme-docs/dist/schemas.js'
const required = '  children: reactNode,'
const optional = '  children: reactNode.optional(),'

if (!existsSync(schemaPath)) {
  process.exit(0)
}

const source = readFileSync(schemaPath, 'utf8')
if (source.includes(optional)) {
  process.exit(0)
}
if (!source.includes(required)) {
  console.warn(
    'Skipped Nextra layout schema patch: expected `children: reactNode` was not found.',
  )
  process.exit(0)
}

writeFileSync(schemaPath, source.replace(required, optional))
