# Lab 01: Build a Switch

**Curriculum:** Module 1 (Network Models & Ethernet)
**Goal:** understand what a switch does by building one: how it learns where machines are,
what it does when it doesn't know, and what an Ethernet frame looks like inside.

**Before you start:** finish (or at least read) Lab 00, and have Docker and containerlab
installed. See [Set up your computer](../../SETUP.md).

## Topology

```
              ┌─────────────── sw ───────────────┐
              │  eth1     eth2     eth3     eth4 │   a plain Linux box with four ports.
              └───┬────────┬────────┬────────┬───┘   Turning it into a switch is the lab.
                  │        │        │        │
                eth1     eth1     eth1     eth1
               ┌──┴─┐   ┌──┴─┐   ┌──┴─┐   ┌──┴─┐
               │ h1 │   │ h2 │   │ h3 │   │ h4 │
               └────┘   └────┘   └────┘   └────┘
```

Each node also has `eth0` on the management network (172.20.20.0/24), as in Lab 00.

## Addressing plan

| Node | Lab interface | MAC | IP | Management IP | Shell |
|---|---|---|---|---|---|
| h1 | eth1 | 02:00:00:00:00:01 | 10.1.0.1/24 | 172.20.20.2 | `docker exec -it clab-lab01-h1 zsh` |
| h2 | eth1 | 02:00:00:00:00:02 | 10.1.0.2/24 | 172.20.20.3 | `docker exec -it clab-lab01-h2 zsh` |
| h3 | eth1 | 02:00:00:00:00:03 | 10.1.0.3/24 | 172.20.20.4 | `docker exec -it clab-lab01-h3 zsh` |
| h4 | eth1 | 02:00:00:00:00:04 | 10.1.0.4/24 | 172.20.20.5 | `docker exec -it clab-lab01-h4 zsh` |
| sw | eth1–eth4 | (random) | none | 172.20.20.6 | `docker exec -it clab-lab01-sw zsh` |

IPv6 is switched off on the lab interfaces, so captures only show what the guide discusses.

## Lifecycle

```bash
containerlab deploy               # from this folder
containerlab destroy --cleanup    # stop it and remove everything it created
```

The switch you build lives only in memory. After a redeploy, rebuild it (guide step 5).

## How to work through this lab

| Order | File | What it is |
|---|---|---|
| 1 | [Guide: Build a Switch](guide.md) | **The walkthrough.** Start here. Read it on the [course site](https://dbrucknr.github.io/network-engineering-curriculum/labs/01-ethernet-arp/guide), where the diagrams and the switch simulator work. |
| 2 | [Exercises](EXERCISES.md) | **Practice.** The same skills with different hosts, plus one new idea. Keep the guide open next to it. |
| 3 | [`notes.md`](notes.md) | **Your notes.** Fill in the blanks as you do the exercises. |

## What you'll be able to do afterward

- Explain why switches exist, and build one from a plain Linux machine
- Predict which machines see which frames, and confirm it with tcpdump
- Tell a switch's MAC table from a host's ARP table
- Read an Ethernet frame's header from raw bytes, and explain layers 2 and 3
- Recognize duplicate IPs, duplicate MACs and detached ports from their symptoms
