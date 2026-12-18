import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// The landing page (site/) is the Pages root; these docs are built into its docs/ folder,
// so they are served from https://steffenr.github.io/skoda-mate/docs/.
const SITE = 'https://steffenr.github.io/skoda-mate/'

export default withMermaid(
  defineConfig({
    title: 'Škoda Mate',
    description:
      'Documentation for Škoda Mate, the self-hosted trip, charge and remote-control dashboard on the official MyŠkoda Public API.',
    lang: 'en',
    base: '/skoda-mate/docs/',
    cleanUrls: true,
    lastUpdated: true,
    head: [['link', { rel: 'icon', href: '/skoda-mate/docs/icon.svg', type: 'image/svg+xml' }]],
    themeConfig: {
      logo: '/icon.svg',
      // Until a guide has moved into these docs, nav and sidebar point at its current home.
      nav: [
        { text: 'Project page', link: SITE },
        { text: 'Home Assistant', link: `${SITE}docs/home-assistant.html` },
        { text: 'Webhooks', link: `${SITE}docs/webhooks.html` },
      ],
      sidebar: [
        {
          text: 'Guides',
          items: [
            { text: 'Home Assistant', link: `${SITE}docs/home-assistant.html` },
            { text: 'Webhooks', link: `${SITE}docs/webhooks.html` },
            { text: 'evcc', link: 'https://github.com/steffenr/skoda-mate/blob/main/docs/EVCC.md' },
            { text: 'Places', link: 'https://github.com/steffenr/skoda-mate/blob/main/docs/PLACES.md' },
            { text: 'Unraid', link: 'https://github.com/steffenr/skoda-mate/blob/main/docs/UNRAID.md' },
          ],
        },
      ],
      socialLinks: [
        { icon: 'github', link: 'https://github.com/steffenr/skoda-mate' },
        {
          icon: { svg: '<svg role="img" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><title>Buy me a coffee</title><path d="M9.197 0l-1.619 3.735h-2.407v3.359h0.921l0.943 5.975h-1.473l1.948 10.973 1.249-0.015 1.256 7.973h11.891l0.083-0.531 1.172-7.443 1.188 0.015 1.943-10.973h-1.407l0.937-5.975h1.011v-3.359h-2.557l-1.625-3.735zM9.901 1.073h12.057l1.025 2.375h-14.115zM6.235 4.803h19.525v1.228h-19.525zM6.839 14.136h18.183l-1.568 8.823-7.536-0.079-7.511 0.079z"/></svg>' },
          link: 'https://buymeacoffee.com/steffenr',
          ariaLabel: 'Buy me a coffee',
        },
      ],
      search: { provider: 'local' },
      editLink: {
        pattern: 'https://github.com/steffenr/skoda-mate/edit/main/docs-site/:path',
        text: 'Suggest a change on GitHub',
      },
      footer: {
        message: 'Released under the AGPL-3.0-only licence. Not affiliated with Škoda Auto.',
        copyright: '© 2026 Steffen Rühlmann',
      },
    },
    // A system font stack is available immediately, so labels are measured with the font they are drawn in
    // (the web font loads later and would leave clipped text).
    mermaid: { fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif', flowchart: { padding: 12 } },
    vite: {
      // Mermaid pulls in CommonJS-only packages (fastdom, dayjs, …). Without pre-bundling them the dev server
      // fails with "does not provide an export named 'default'", which stops the whole client app: no search,
      // no diagrams and a dead theme switch. The production build is not affected.
      optimizeDeps: { include: ['mermaid'] },
    },
  }),
)
