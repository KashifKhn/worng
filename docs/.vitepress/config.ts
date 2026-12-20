import { defineConfig } from 'vitepress'

const SITE_URL = 'https://worng.kashifkhan.dev'
const SITE_TITLE = 'WORNG — Wrong by Design, Right by Accident'
const SITE_DESCRIPTION =
  'WORNG is an esoteric language where every construct is inverted: comments execute, programs run bottom to top, and + subtracts. Free Go interpreter.'

export default defineConfig({
  title: 'WORNG',
  titleTemplate: ':title — WORNG',
  description: SITE_DESCRIPTION,

  // Custom domain on Vercel → deployed at root
  base: '/',

  // Canonical URL for sitemap + meta
  sitemap: {
    hostname: SITE_URL,
  },

  // Clean URLs — no .html suffix
  cleanUrls: true,

  // Last-updated timestamp from git
  lastUpdated: true,

  head: [
    // Favicon
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'shortcut icon', href: '/favicon.ico' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],

    // Go WASM runtime support for the playground (deferred so it does not block rendering)
    ['script', { src: '/wasm_exec.js', defer: '' }],

    // Discoverability and installability
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: 'WORNG updates', href: '/feed.xml' }],

    // Primary meta (canonical and hreflang are injected per page via transformPageData)
    ['meta', { name: 'author', content: 'KashifKhn' }],
    ['meta', { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' }],

    // Open Graph
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'WORNG' }],
    ['meta', { property: 'og:title', content: SITE_TITLE }],
    ['meta', { property: 'og:description', content: SITE_DESCRIPTION }],
    ['meta', { property: 'og:url', content: SITE_URL }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/og-image.png` }],
    ['meta', { property: 'og:image:type', content: 'image/png' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'WORNG — Wrong by Design, Right by Accident' }],
    ['meta', { property: 'og:locale', content: 'en_US' }],

    // Twitter / X
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:site', content: '@KashifKhn' }],
    ['meta', { name: 'twitter:creator', content: '@KashifKhn' }],
    ['meta', { name: 'twitter:title', content: SITE_TITLE }],
    ['meta', { name: 'twitter:description', content: SITE_DESCRIPTION }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/og-image.png` }],
    ['meta', { name: 'twitter:image:alt', content: 'WORNG — Wrong by Design, Right by Accident' }],

    // Theme colour for mobile browsers
    ['meta', { name: 'theme-color', content: '#E84545' }],

    // Google Search Console verification (domain verified via DNS — this tag is belt-and-suspenders)
    // If you have a meta verification code from GSC, add it here:
    // ['meta', { name: 'google-site-verification', content: 'YOUR_VERIFICATION_CODE' }],

    // Preconnect for fonts (JetBrains Mono from Google Fonts if loaded)
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
    }],
  ],

  // Exclude raw spec files — they're source-of-truth docs, not website pages
  srcExclude: ['**/SPEC.md', '**/ARCHITECTURE.md', '**/ROADMAP.md', '**/WEBSITE.md', '**/RELEASE.md'],

  // Inject JSON-LD structured data, image attributes, and FAQ schema
  transformHtml(code, id) {
    const isHome = id.endsWith('index.html')

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'WORNG',
        description: SITE_DESCRIPTION,
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-US',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'WORNG',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/logo.svg`,
          width: 512,
          height: 512,
        },
        description: 'Open-source esoteric programming language with an interpreter written in Go.',
        foundingDate: '2026',
        founder: { '@id': `${SITE_URL}/#person` },
        sameAs: [
          'https://github.com/KashifKhn/worng',
          'https://kashifkhan.dev',
        ],
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: 'KashifKhn',
        url: 'https://kashifkhan.dev',
        jobTitle: 'Software developer',
        description: 'Creator and maintainer of the WORNG programming language and Go interpreter.',
        knowsAbout: ['Go', 'Programming language design', 'Esoteric programming languages', 'Tree-sitter', 'Language Server Protocol'],
        sameAs: [
          'https://github.com/KashifKhn',
          'https://kashifkhan.dev',
        ],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#software`,
        name: 'WORNG',
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Linux, macOS, Windows',
        programmingLanguage: 'Go',
        license: 'https://opensource.org/license/mit',
        author: { '@id': `${SITE_URL}/#person` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        codeRepository: 'https://github.com/KashifKhn/worng',
        version: '0.2.0',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'TechArticle',
        '@id': `${SITE_URL}/#article`,
        headline: 'WORNG — Wrong by Design, Right by Accident',
        description: SITE_DESCRIPTION,
        url: SITE_URL,
        author: { '@id': `${SITE_URL}/#person` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-US',
        datePublished: '2026-01-01',
        dateModified: '2026-12-20',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
    ]

    if (isHome) {
      const faqs = [
        [
          'What is WORNG best used for?',
          'It is best used for learning, puzzles, creative coding, and exploring how interpreters and language design work. It is not aimed at production web services.',
        ],
        [
          'Why does the language invert every keyword?',
          'Inversion is the central design idea: each familiar construct does the opposite of what its name implies. That constraint keeps the language small and makes readers pay close attention to meaning.',
        ],
        [
          'How do you print text normally instead of reversed?',
          'Use a raw string prefixed with a tilde, for example input ~"Hello, World!". Regular strings reverse when shown on screen, while raw strings keep their original order.',
        ],
        [
          'When should you choose the ttb execution order?',
          'Choose top-to-bottom mode with --order=ttb while learning, debugging, or comparing examples with conventional languages. The default bottom-to-top mode is the authentic behavior.',
        ],
        [
          'Who created WORNG and who maintains it?',
          'KashifKhn created and maintains the project, including the Go interpreter, language server, editor setup, documentation, and playground.',
        ],
        [
          'Can I run WORNG without installing anything?',
          'Yes. Open the playground in a modern browser and press Run. The interpreter is compiled to WebAssembly and runs locally in your browser tab.',
        ],
        [
          'Is WORNG suitable for production software?',
          'No, and we do not recommend it for production systems. WORNG excels as a teaching and creative tool, and its implementation is a useful reference for building small interpreters.',
        ],
      ]

      graph.push({
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: faqs.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      })
    }

    const jsonLd = { '@context': 'https://schema.org', '@graph': graph }
    const scriptTag = `<script type="application/ld+json">${JSON.stringify(jsonLd)}<\/script>`
    code = code.replace('</head>', `${scriptTag}</head>`)

    return code.replace(/<img\b([^>]*)>/g, (match, attrs: string) => {
      let out = attrs
      if (!/\balt=/.test(out)) {
        out += ' alt="WORNG logo — an esoteric programming language"'
      } else if (/\balt=(?:"\s*"|'\s*'|\s)/.test(out)) {
        out = out.replace(/\balt=(?:"\s*"|'\s*')/, 'alt="WORNG logo — an esoteric programming language"')
      }
      if (!/\bwidth=/.test(out) || !/\bheight=/.test(out)) {
        let dims = ' width="180" height="180"'
        if (/\bclass="[^"]*\blogo\b/.test(out)) dims = ' width="32" height="32"'
        else if (/\bsrc="[^"]*og-image/.test(out)) dims = ' width="1200" height="630"'
        if (!/\bwidth=/.test(out) && !/\bheight=/.test(out)) out += dims
      }
      return `<img${out}>`
    })
  },

  // Inject canonical URL, hreflang, and per-page social metadata
  transformPageData(pageData) {
    const rel = pageData.relativePath.replace(/\.md$/, '')
    const slug = rel === 'index' ? '' : rel.replace(/\/index$/, '')
    const pageUrl = slug ? `${SITE_URL}/${slug}` : SITE_URL
    const title = pageData.frontmatter.title
      ? `${pageData.frontmatter.title} — WORNG`
      : SITE_TITLE
    const description = pageData.frontmatter.description ?? SITE_DESCRIPTION

    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: pageUrl }],
      ['link', { rel: 'alternate', hreflang: 'en', href: pageUrl }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: pageUrl }],
      ['meta', { property: 'og:url', content: pageUrl }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    )
  },

  themeConfig: {
    logo: { src: '/logo.svg', alt: 'WORNG logo — an esoteric programming language', width: '32', height: '32' },
    siteTitle: 'WORNG',

    editLink: {
      pattern: 'https://github.com/KashifKhn/worng/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },

    lastUpdated: {
      text: 'Last updated',
      formatOptions: { dateStyle: 'short' },
    },

    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Language', link: '/language/overview' },
      { text: 'Examples', link: '/examples' },
      { text: 'Playground', link: '/playground' },
      {
        text: 'v0.2.0',
        items: [
          { text: 'Changelog', link: 'https://github.com/KashifKhn/worng/releases' },
          { text: 'Roadmap', link: '/roadmap' },
        ],
      },
    ],

    sidebar: [
      {
        text: 'Guide',
        collapsed: false,
        items: [
          { text: 'Getting Started', link: '/guide/getting-started' },
          { text: 'LSP Setup', link: '/guide/lsp' },
          { text: 'Neovim Setup', link: '/guide/neovim' },
        ],
      },
      {
        text: 'Language Reference',
        collapsed: false,
        items: [
          { text: 'Overview', link: '/language/overview' },
          { text: 'Execution Model', link: '/language/execution-model' },
          { text: 'Data Types', link: '/language/data-types' },
          { text: 'Operators', link: '/language/operators' },
          { text: 'Control Flow', link: '/language/control-flow' },
          { text: 'Variables', link: '/language/variables' },
          { text: 'Functions', link: '/language/functions' },
          { text: 'Input & Output', link: '/language/io' },
          { text: 'Error Handling', link: '/language/error-handling' },
          { text: 'Modules', link: '/language/modules' },
          { text: 'Reserved Words', link: '/language/reserved-words' },
          { text: 'Grammar', link: '/language/grammar' },
        ],
      },
      {
        text: 'Internals',
        collapsed: true,
        items: [
          { text: 'Architecture', link: '/architecture' },
          { text: 'Roadmap', link: '/roadmap' },
        ],
      },
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/KashifKhn/worng' },
    ],

    footer: {
      message: 'Wrong by design. Right by accident.',
      copyright: 'MIT License — KashifKhn',
    },

    search: {
      provider: 'local',
    },
  },
})
