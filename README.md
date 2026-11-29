# Network Engineering Curriculum

A self-paced path into network engineering for people starting from zero. You learn by
building small networks on your own computer with [containerlab](https://containerlab.dev),
following step-by-step guides that show every command with its real output.

**Read it as a website:** https://dbrucknr.github.io/network-engineering-curriculum/

## Start here

1. **[Set up your computer](SETUP.md):** install Docker and containerlab, and get the lab images.
2. **[Lab 00 guide: Connect Two Linux Hosts](labs/00-orientation/guide.md):** your first lab. Best
   read [on the website](https://dbrucknr.github.io/network-engineering-curriculum/labs/00-orientation/guide),
   where the diagrams and interactive tools work.
3. **[The curriculum](CURRICULUM.md):** the full plan, module by module.

## What you need

| Tool | What it's for | Install |
|---|---|---|
| Linux (or a Linux VM) | Where the labs run. macOS and Windows work through a VM or WSL. | [macOS](https://containerlab.dev/macos/) · [Windows](https://containerlab.dev/windows/) |
| [Docker](https://docs.docker.com/engine/install/) | Runs the containers each lab is built from | [Install Docker Engine](https://docs.docker.com/engine/install/) |
| [containerlab](https://containerlab.dev) | Builds a network of containers from a topology file | [Install containerlab](https://containerlab.dev/install/) |
| 4 GB RAM (8 GB+ from Module 3) | Later labs run memory-hungry network devices | |
| Arista cEOS image (from Module 3) | The network OS used as the example from Module 3 on (free account needed) | [Download](https://www.arista.com/en/support/software-download) · [Import steps](SETUP.md#arista-ceos-manual-needed-from-module-3) |

[SETUP.md](SETUP.md) walks through all of it, including how to check each step worked.

## How each lab is organized

```
labs/NN-name/
  topology.clab.yml   the network: machines and the cables between them
  README.md           overview: what you'll build and do
  guide.md            the step-by-step walkthrough (read this first)
  EXERCISES.md        practice on your own, with the guide open
  notes.md            a blank template for your own notes
```

Running a lab:

```bash
cd labs/00-orientation
containerlab deploy              # build and start it
containerlab destroy --cleanup   # stop it and remove everything it created
```

## Working on the website

The site is built with [VitePress](https://vitepress.dev) from the Markdown files in this
repo. You only need this to change the site, not to do the labs. It requires
[Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run docs:dev      # live preview at http://localhost:5173/network-engineering-curriculum/
npm run docs:build    # production build into .vitepress/dist
```

Every push to `main` rebuilds and publishes the site through GitHub Actions
(`.github/workflows/deploy-site.yml`).
