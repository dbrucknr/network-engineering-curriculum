# Network Engineering Curriculum

A self-paced path into network engineering for people starting from zero, built around
hands-on [containerlab](https://containerlab.dev) labs you run on your own computer.

**Read it as a website:** https://dbrucknr.github.io/network-engineering-curriculum/

- [`CURRICULUM.md`](CURRICULUM.md): the full plan, module by module
- [`labs/`](labs/): one folder per lab, each with a topology, a step-by-step guide, exercises
  and a notes template

## Running a lab

You need Linux with Docker and containerlab installed. Then:

```bash
cd labs/00-orientation
containerlab deploy
```

## Working on the site locally

The site is built with [VitePress](https://vitepress.dev) from the Markdown files in this repo.

```bash
npm install
npm run docs:dev      # live preview at http://localhost:5173/network-engineering-curriculum/
npm run docs:build    # production build into .vitepress/dist
```

Every push to `main` rebuilds and publishes the site through GitHub Actions
(`.github/workflows/deploy-site.yml`).
