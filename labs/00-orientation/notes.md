# Lab 00: My Notes

> Section numbers match `EXERCISES.md`. Paste real command output, since it's more
> useful later than a description. Fill in "Why" even when you got it right.

## 1. Deploy and look around

**Containers created and their names:**

**Management IPs:**

**What's in the generated `clab-lab00/` directory, and what I think it's for:**

## 2. Get into every node

| Node | How I got in | Interface name for the link | Up? |
|---|---|---|---|
| h1 | | | |
| h2 | | | |
| srl | | | |
| ceos | | | |

## 3. The "cable" is a veth pair

**Evidence that h1:eth1 and h2:eth1 are the same cable:**

```
(paste ip -d link output from both hosts)
```

**In my own words, a veth pair is:**

## 4. Make h1 talk to h2

**Commands I ran:**

```
```

**The route that appeared by itself, and why I think it appeared:**

## 5. Watch the packets

**Packets I saw that weren't ICMP (revisit after Lab 01):**

```
(paste)
```

**What I saw when I expanded the layers in Wireshark:**

## 6. The Linux toolbox

| Command | What it shows |
|---|---|
| `ip -br addr` | |
| `ip -br link` | |
| `ip route` | |
| `ip neigh` | |
| `ss -tulpn` | |

## 7. Break it

**1. h1's eth1 down. What h2 reported, and why it noticed:**

**2. After destroy/deploy, what survived and what didn't:**

**3. What `--cleanup` changed:**

## Done-when self-check

In my own words, without looking anything up:

**How containerlab wires two nodes together:**

**How I'd capture a link to a `.pcap`:**

## Questions / things to revisit
