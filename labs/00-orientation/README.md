# Lab 00: Orientation & Tooling

**Curriculum:** Module 0
**Goal:** get comfortable with the containerlab lifecycle, getting into nodes, and
capturing packets, before any of it has to teach you networking.

**Before you start:** Docker, containerlab and the lab images must be installed. See
[Set up your computer](../../SETUP.md).

## Topology

```
   ┌──────┐  eth1      eth1  ┌──────┐
   │  h1  ├──────────────────┤  h2  │      Linux hosts (netshoot)
   └──────┘                  └──────┘

   ┌──────┐  e1-1      eth1  ┌──────┐
   │ srl  ├──────────────────┤ ceos │      Nokia SR Linux  <->  Arista cEOS
   └──────┘                  └──────┘

   Every node also has eth0 / mgmt0 on the management network (172.20.20.0/24).
   Ignore it for lab traffic; it's how *you* reach the nodes.
```

| Node | Kind | How to get a shell / CLI |
|---|---|---|
| h1, h2 | Linux | `docker exec -it clab-lab00-h1 zsh` |
| srl | Nokia SR Linux | `ssh admin@clab-lab00-srl` (password `NokiaSrl1!`) |
| ceos | Arista cEOS | `ssh admin@clab-lab00-ceos` (password `admin`), or `docker exec -it clab-lab00-ceos Cli` |

## Lifecycle

Run these from this directory:

```bash
containerlab deploy                 # finds topology.clab.yml automatically
containerlab inspect                # list nodes, their state, and management IPs
containerlab graph                  # web topology view at http://localhost:50080 (Ctrl+C to stop)
containerlab destroy                # stop and remove the containers
containerlab destroy --cleanup      # ...and delete the generated clab-lab00/ directory too
```

The vendor routers take about 1–2 minutes to finish booting after `deploy` returns.
If SSH is refused, wait a bit and try again.

## How to work through this lab

| Order | File | What it is |
|---|---|---|
| 1 | [Guide: Connect Two Linux Hosts](guide.md) | **The walkthrough.** Start here. Starts the lab, connects h1 to h2, and covers five common mistakes. Read it on the [course site](https://dbrucknr.github.io/network-engineering-curriculum/labs/00-orientation/guide), where the diagrams and interactive tools work. |
| 2 | [Exercises](EXERCISES.md) | **Practice.** The same skills with new addresses. Keep the guide open next to it. |
| 3 | [`notes.md`](notes.md) | **Your notes.** Fill in the blanks as you do the exercises. |

## What you'll be able to do afterward

- Start the lab and get into every node
- Find both ends of a virtual cable
- Give two hosts addresses, ping across the cable, and prove the ping used it
- Capture a ping with tcpdump and name each packet
- Recognize the five common addressing mistakes from their symptoms
