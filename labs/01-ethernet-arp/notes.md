# Lab 01: My Notes

> Section numbers match `EXERCISES.md`. **Write the Prediction before running anything.**
> Paste real command output under Result. "Why" is the most important part, so fill it in
> even when your prediction was right.

## Part A: Build the switch

### A1. Why doesn't this work?

**Prediction:**

**Result:**

```
(sw eth1 / eth2 captures)
```

- Do frames from h1 reach sw?
- Do they leave toward h2?
- What is h1 sending?

**Why:**

### A2. Turn sw into a switch

**Commands I ran:**

```
```

**Looking back at A1, what was actually missing:**

## Part B: ARP

### B1. The ARP cache

**Before and after flush:**

```
```

### B2. The first ping, frame by frame

**Prediction:**
1. Frames h2 sees:
2. Frames h3 sees, and why:
3. Destination MAC of h1's first frame:

**Result:**

```
(h2 capture)
```

```
(h3 capture)
```

**Why I was right / wrong:**

**How h2 learned h1's MAC without asking:**

### B3. Neighbor states

**States I observed, and what they mean:**

**Why an OS would "forget" a MAC address:**

## Part C: MAC learning

### C1. Read the MAC table

```
(bridge fdb output)
```

**What determines whether a MAC appears here:**

### C2. Watch it learn live

**Original ageing time:**

**What I saw happen as entries aged out:**

### C3. Unknown unicast flooding

**Prediction (who receives the frames for 02:00:00:00:00:99?):**

**Result:**

**Why:**

## Part D: Inside the frame

### D1. Read the bytes

```
(tcpdump -xx output)
```

| Field | Bytes (hex) | Meaning |
|---|---|---|
| Destination MAC | | |
| Source MAC | | |
| EtherType (ARP frame) | | |
| EtherType (ICMP frame) | | |
| Source IP (ICMP frame) | | |
| Destination IP (ICMP frame) | | |

### D2. MTU

**eth1 MTU:**

**Why a lab tool might choose a bigger default:**

## Part E: Break it

### E1. Duplicate IP

**Prediction:**

**Result:**

**What `arping -D` told me:**

### E2. Duplicate MAC

**Prediction:**

**What happened to the FDB entry:**

**Effect on traffic meant for h2:**

### E3. Unplug a port

**What h3 could still reach:**

**FDB after ageing:**

### Preview: loops

**My on-paper reasoning about two switches joined by two cables:**

## Teach it back

Explain the B2 frame sequence as if teaching someone who has never heard of ARP:

## Done-when self-check

**Encapsulation of an HTTP request, application down to Ethernet (draw or list the layers):**

**Why a switch floods unknown-unicast frames:**

## Questions / things to revisit
