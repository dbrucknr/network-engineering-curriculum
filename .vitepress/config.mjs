import { defineConfig } from "vitepress"

// The site is built from the Markdown files already in the repo (CURRICULUM.md and each
// lab's README.md / guide.md / EXERCISES.md), so there is one copy of every page.
export default defineConfig({
  title: "Network Engineering Curriculum",
  description: "Learn network engineering from zero with hands-on containerlab labs.",
  base: "/network-engineering-curriculum/",
  cleanUrls: true,
  lastUpdated: true,

  srcExclude: [
    "README.md", // the GitHub landing page; index.md is the site's home page
    "CLAUDE.md",
    "CLAUDE.local.md", // personal and gitignored; never part of the site
    "**/notes.md", // the learner's personal notes stay out of the site
    "quickstart/**",
    "node_modules/**",
  ],
  rewrites: {
    "labs/:lab/README.md": "labs/:lab/index.md",
  },
  // Links to files that aren't pages (notes templates, topology files) are fine on GitHub.
  ignoreDeadLinks: [/notes(\.md)?$/, /\.ya?ml$/],

  // Links that leave the current lab (relative links starting with "../", e.g. a guide
  // pointing back at Lab 00, or at the setup page) open in a new tab, so the reader can
  // look something up without losing their place. Sidebar, nav and same-lab links don't.
  markdown: {
    config(md) {
      const render = md.renderer.rules.link_open || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const leavesLab = (tokens[idx].attrGet("href") || "").startsWith("../")
        // Let VitePress turn "../x.md" into the page's real address first (it skips links
        // that already have a target), then add the new-tab attributes and render again.
        const html = render(tokens, idx, options, env, self)
        if (!leavesLab) return html
        tokens[idx].attrSet("target", "_blank")
        tokens[idx].attrSet("rel", "noopener")
        return self.renderToken(tokens, idx, options)
      }
    },
  },

  themeConfig: {
    nav: [
      { text: "Setup", link: "/SETUP" },
      { text: "Curriculum", link: "/CURRICULUM" },
      {
        text: "Labs",
        items: [
          { text: "Lab 00: Connect two Linux hosts", link: "/labs/00-orientation/guide" },
          { text: "Lab 01: Build a switch", link: "/labs/01-ethernet-arp/guide" },
        ],
      },
    ],
    sidebar: [
      {
        text: "Start here",
        items: [
          { text: "Set up your computer", link: "/SETUP" },
          { text: "Curriculum", link: "/CURRICULUM" },
        ],
      },
      {
        text: "Lab 00: Orientation",
        items: [
          { text: "Overview", link: "/labs/00-orientation/" },
          { text: "Guide: Connect two Linux hosts", link: "/labs/00-orientation/guide" },
          { text: "Exercises", link: "/labs/00-orientation/EXERCISES" },
        ],
      },
      {
        text: "Lab 01: Ethernet & switching",
        items: [
          { text: "Overview", link: "/labs/01-ethernet-arp/" },
          { text: "Guide: Build a switch", link: "/labs/01-ethernet-arp/guide" },
          { text: "Exercises", link: "/labs/01-ethernet-arp/EXERCISES" },
        ],
      },
    ],
    outline: { level: [2, 3], label: "On this page" },
    search: { provider: "local" },
    socialLinks: [{ icon: "github", link: "https://github.com/dbrucknr/network-engineering-curriculum" }],
    editLink: {
      pattern: "https://github.com/dbrucknr/network-engineering-curriculum/edit/main/:path",
      text: "Suggest a change to this page",
    },
  },
})
