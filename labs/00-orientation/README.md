# Lab 00: Orientation & Tooling

**Curriculum:** Module 0
**Goal:** get comfortable with the containerlab lifecycle, getting into nodes, and
capturing packets, before any of it has to teach you networking.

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

## Before you start

Read the primer, **How h1 reaches h2** ([`docs/primer.html`](../../docs/primer.html), open it
with `xdg-open docs/primer.html` from the repo root). It explains every term used in this lab.

## What you'll do

- Start the lab and get into every node
- Find both ends of a virtual cable
- Give two hosts addresses and ping across the cable, and prove the ping used it
- Capture the ping with tcpdump and identify each packet
- Unplug the cable and restart the lab, to see what failure and forgetting look like

Now open [EXERCISES.md](EXERCISES.md).
