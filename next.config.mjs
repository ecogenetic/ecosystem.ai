import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import nextra from 'nextra'
import NextBundleAnalyzer from '@next/bundle-analyzer'

/** Changelog slugs use dots in filenames; some clients request hyphenated paths (e.g. RAG anchors). */
function changelogHyphenSlugRedirects() {
  const dir = join(process.cwd(), 'content/changelog')
  return readdirSync(dir)
    .filter((name) => name.endsWith('.mdx'))
    .flatMap((name) => {
      const slug = name.replace(/\.mdx$/, '')
      if (!slug.includes('.')) return []
      const hyphenSlug = slug.replace(/\./g, '-')
      if (hyphenSlug === slug) return []
      return [[`/changelog/${hyphenSlug}`, `/changelog/${slug}`]]
    })
}

const withBundleAnalyzer = NextBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

const nonPermanentRedirects = [
  ['/docs/changelog', '/changelog'],
  ...changelogHyphenSlugRedirects(),
  ['/discord', 'https://discord.com/channels/1465898795949756458/1468558966513598526'],
  ['/demo', 'https://medemo.ecosystem.ai'],
  ['/issue', 'https://github.com/ecogenetic/developer/issues/new/choose'],
  ['/new-issue', 'https://github.com/ecogenetic/developer/issues/new/choose'],
  ['/issues', 'https://github.com/ecogenetic/developer/issues'],
  ['/gh-support', 'https://github.com/ecogenetic/developer/discussions/categories/support'],
  ['/gh-discussions', 'https://github.com/ecogenetic/developer/discussions'],
  ['/roadmap', '/blog/2025-07-03_2026_roadmap'],
  ...[].map((path) => [path, path + '/overview']),
]

const permanentRedirects = [
  ['/docs/documentation', '/docs'],
  ['/docs/documentation/:path*', '/docs'],
  ['/README', '/docs'],
  ['/docs/local', '/docs/quick_start/local_setup'],
  ['/docs/local/docker', '/docs/quick_start/local_setup'],
  ['/docs/quick_start/marketplace', '/docs/marketplace'],
  ['/docs/workers/agents', '/docs/configuration/workbench_apis/agents'],
  ['/docs/runtime/model_convergence', '/docs/user_guides/model_convergence'],
  ['/docs/configuration/algorithms/baysianprobabilistic', '/docs/configuration/algorithms/bayesianprobabilistic'],
  ['/pricing', '/docs'],
]

const withNextra = nextra({
  latex: {
    renderer: 'mathjax'
  },
  defaultShowCopyCode: true,
})

export default withBundleAnalyzer(
  withNextra({
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'static.developer.ai',
          port: '',
          pathname: '/**',
        },
        {
          protocol: 'https',
          hostname: 'github.com',
          port: '',
          pathname: '/**',
        },
      ],
    },
    headers() {
      const cspHeader = `
        default-src 'self' https: wss:;
        script-src 'self' 'unsafe-eval' 'unsafe-inline' https:;
        style-src 'self' 'unsafe-inline' https:;
        img-src 'self' https: blob: data:;
        media-src 'self' https: blob: data:;
        font-src 'self' https:;
        frame-src 'self' https:;
        worker-src 'self' blob:;
        object-src 'none';
        base-uri 'self';
        form-action 'self';
        frame-ancestors 'none';
        upgrade-insecure-requests;
        block-all-mixed-content;
      `
      return [
        {
          source: '/:path*',
          headers: [
            { key: 'x-frame-options', value: 'SAMEORIGIN' },
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            { key: 'Permissions-Policy', value: 'autoplay=*, fullscreen=*, microphone=*' },
          ],
        },
        {
          source: '/:path((?!api).*)*',
          headers: [
            {
              key: 'Content-Security-Policy',
              value: cspHeader.replaceAll('\n', ''),
            },
          ],
        },
      ]
    },
    redirects: async () => [
      ...nonPermanentRedirects.map(([source, destination]) => ({
        source,
        destination,
        permanent: source.startsWith('/changelog/') && destination.startsWith('/changelog/'),
      })),
      ...permanentRedirects.map(([source, destination]) => ({
        source,
        destination,
        permanent: false,
      })),
    ],
    transpilePackages: ['react-tweet', 'react-syntax-highlighter', 'geist'],
    serverExternalPackages: ['mongoose'],
  })
)
