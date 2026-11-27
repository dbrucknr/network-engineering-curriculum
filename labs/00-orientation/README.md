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

## What you'll learn

- What containerlab actually builds: containers, network namespaces, and veth "cables"
- The three styles of interface naming you'll meet (`eth1`, `ethernet-1/1`, `Ethernet1`)
- The everyday Linux networking commands: `ip`, `ss`, `ping`, `tcpdump`
- How to capture traffic and open it in Wireshark
- What survives a `destroy` and what doesn't

Now open [EXERCISES.md](EXERCISES.md).
