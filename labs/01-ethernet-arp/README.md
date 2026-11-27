# Lab 01: Ethernet, Switching & ARP

**Curriculum:** Module 1
**Goal:** see exactly what happens on the wire when one computer talks to another on the
same network: how frames are built, how a switch decides where to send them, and how
an IP address gets turned into a MAC address.

## Topology

```
              ┌─────────────── sw ───────────────┐
              │  eth1     eth2     eth3     eth4 │   ← a Linux box with 4 ports.
              └───┬────────┬────────┬────────┬───┘     It is NOT a switch yet.
                  │        │        │        │
                eth1     eth1     eth1     eth1
               ┌──┴─┐   ┌──┴─┐   ┌──┴─┐   ┌──┴─┐
               │ h1 │   │ h2 │   │ h3 │   │ h4 │
               └────┘   └────┘   └────┘   └────┘
```

## Addressing plan

| Host | Interface | MAC | IP |
|---|---|---|---|
| h1 | eth1 | 02:00:00:00:00:01 | 10.1.0.1/24 |
| h2 | eth1 | 02:00:00:00:00:02 | 10.1.0.2/24 |
| h3 | eth1 | 02:00:00:00:00:03 | 10.1.0.3/24 |
| h4 | eth1 | 02:00:00:00:00:04 | 10.1.0.4/24 |
| sw | eth1–eth4 | (random) | none: a switch doesn't need IPs to switch |

All hosts are on one network (10.1.0.0/24), which is also one *broadcast domain*.

## Deploy / destroy

```bash
containerlab deploy
containerlab destroy --cleanup
```

Get a shell: `docker exec -it clab-lab01-h1 zsh` (or `-sw`, `-h2`, ...).
You'll often want 3–4 terminals open at once: one per host you're watching.

## Things to know before you start

- **Ignore `eth0`.** It's the management network that containerlab adds so you can reach
  the nodes. All lab traffic is on `eth1` (hosts) and `eth1`–`eth4` (sw).
  Use `ip neigh show dev eth1` to keep management entries out of the output.
- **A useful tcpdump command** for this lab:
  `tcpdump -nn -e -i eth1 'arp or icmp'`
  `-e` prints MAC addresses, and the filter hides IPv6 background chatter. Try it once
  *without* the filter too, so you know what that chatter looks like.
- **Write your predictions down before you run anything.** For most exercises, write
  what you expect to see in `notes.md`, then check. Being wrong and finding out why is
  where most of the learning happens.

## Concepts covered

Ethernet frame (dst MAC, src MAC, EtherType) · broadcast vs unicast · MAC learning ·
the MAC address table (FDB) · flooding of unknown unicast · ARP request/reply · ARP cache ·
MTU · duplicate IP / duplicate MAC symptoms

Now open [EXERCISES.md](EXERCISES.md).
