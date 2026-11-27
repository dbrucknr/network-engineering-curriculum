# Lab 01: Exercises

Before you run a command, **write your prediction in `notes.md`**. Open the hints one at a time.

Suggested reading first: the Ethernet, switching, and ARP videos from Jeremy's IT Lab
(CCNA course, Days 5–9), or the matching sections on practicalnetworking.net.

---

## Part A: Build the switch

### A1. Why doesn't this work?

From h1, `ping 10.1.0.2`. It fails.

Run a capture on **sw**'s `eth1` and on **sw**'s `eth2` while h1 pings. Answer these:
- Do frames from h1 reach sw at all?
- Do they leave sw toward h2?
- What kind of packet is h1 sending? (It isn't ICMP.)

<details><summary>Hint 1</summary>

`docker exec -it clab-lab01-sw tcpdump -nn -e -i eth1`, and a second terminal for `eth2`.
</details>

<details><summary>Hint 2</summary>

Having four cables plugged into a box doesn't make it forward anything. A normal Linux
machine receives frames on an interface and handles them itself. It has no reason to copy
them out of another port. What device *does* copy frames between ports?
</details>

### A2. Turn sw into a switch

On Linux, a software switch is called a **bridge**. Create one on sw, attach all four
ports to it, and get h1 → h2 ping working.

<details><summary>Hint 1</summary>

It's a new link of `type bridge`. Ports are attached by setting their `master`.
`ip link help` and `ip link add help` list the syntax.
</details>

<details><summary>Hint 2</summary>

```
ip link add br0 type bridge
ip link set br0 up
```
Now attach `eth1` to `br0`. Then do the same for `eth2`–`eth4`.
</details>

<details><summary>Hint 3</summary>

`ip link set eth1 master br0`. Check your work with `bridge link show`: all four ports
should be listed and in `forwarding` state.
</details>

Once ping works, ping every host from every other host. Then go back and re-read your
answers from A1.

---

## Part B: ARP, or how h1 learns h2's MAC address

h1 knows h2's **IP** (you typed it). But an Ethernet frame needs a destination **MAC**.
ARP is the protocol that bridges the two.

### B1. The ARP cache

On h1, run `ip neigh show dev eth1`. Then clear it with `ip neigh flush dev eth1`
and check again.

### B2. The first ping, frame by frame

Set up captures on **h2** (the target) and **h3** (a bystander). Leave h4 alone.
Flush h1's ARP cache, then send exactly one ping: `ping -c 1 10.1.0.2`.

**Predict first, in `notes.md`:**
1. How many frames will h2 see, and what is each one?
2. Which of those frames will h3 see? Why only those?
3. What destination MAC address will h1's very first frame use?

<details><summary>Hint 1</summary>

Look at the `ff:ff:ff:ff:ff:ff` in the capture. What does a destination of "all ones" mean?
</details>

<details><summary>Hint 2</summary>

The ARP request is "Who has 10.1.0.2? Tell 10.1.0.1". h1 has no idea which port h2 is on,
or even that h2 exists, so it must ask everybody. The reply only needs to go back to one
host. Did h1 learn anything from the reply? Check `ip neigh` again.
</details>

<details><summary>Hint 3</summary>

Look at **h2's** ARP cache too, right after the ping. h2 learned h1's MAC without asking.
Where did that information come from?
</details>

### B3. Neighbor states

Run `ip neigh show dev eth1` on h1 every few seconds for about a minute after a ping. The
state goes `REACHABLE` → `STALE`. Look up what those states mean (`man ip-neighbour`).
Why would an operating system ever "forget" a MAC address?

---

## Part C: The switch's view, MAC learning

### C1. Read the MAC table

On sw, show the bridge's forwarding database (FDB), which is its MAC address table:

```
bridge fdb show br br0 | grep -v permanent
```

(The `permanent` entries are sw's own interface MACs. Ignore those.)

Which MACs has it learned, and on which ports? What determines whether a host's MAC
appears here?

<details><summary>Hint</summary>

A switch learns from the **source** MAC of frames it *receives*. Can you get h4's MAC to
appear without h4 initiating anything? (What if someone pings h4?)
</details>

### C2. Watch it learn live

On sw: `bridge monitor fdb`. In other terminals, ping between hosts. Then wait. Entries
expire after the bridge's *ageing time*.

Find the ageing time with `ip -d link show br0`. The unit is centiseconds. Set it to
15 seconds so you can watch entries disappear:

<details><summary>Hint</summary>

`ip link set br0 type bridge ageing_time 1500`
</details>

### C3. Unknown unicast flooding

What does a switch do with a frame addressed to a MAC it has **never seen**?

Make one. On h1, add a fake ARP entry for an IP and MAC that don't exist, then ping it:

```
ip neigh add 10.1.0.99 lladdr 02:00:00:00:00:99 dev eth1
ping 10.1.0.99
```

**Predict:** who receives those ping frames? Then capture on h2, h3, and h4 and check.

<details><summary>Hint</summary>

The switch looks up `02:00:00:00:00:99` in its FDB and doesn't find it. Its options are
to drop the frame, or to send it everywhere and hope. It sends it everywhere (except
the port the frame came in on), and keeps doing so because nobody ever replies from
that MAC. In a large network, this is a real performance and security problem.

Clean up afterward: `ip neigh del 10.1.0.99 dev eth1`.
</details>

---

## Part D: Inside the frame

### D1. Read the bytes

Capture a single ARP request and a single ICMP echo request with hex output:

```
tcpdump -nn -e -xx -c 2 -i eth1 'arp or icmp'
```

Using the raw hex, find these by hand:
- Destination MAC (bytes 0–5)
- Source MAC (bytes 6–11)
- EtherType (bytes 12–13). What value means ARP, and what value means IPv4?
- In the ICMP frame, where does the IP header start, and where are the source and destination IPs?

Then confirm in Wireshark. This is the *encapsulation* from the curriculum: Ethernet carries
IP, and IP carries ICMP.

<details><summary>Hint</summary>

ARP is `0x0806`. IPv4 is `0x0800`. The IP header starts right after the 14-byte Ethernet
header. The source and destination IPs are the last 8 bytes of a basic 20-byte IP header.
</details>

### D2. MTU

What MTU does `eth1` have? (`ip link show eth1`.) Look up what MTU means. containerlab's
default is larger than the 1500 bytes you'll see on most real Ethernet networks. Why might
a lab tool pick a bigger default?

---

## Part E: Break it

Restore each change before moving to the next one.

### E1. Duplicate IP

Change h4's address to `10.1.0.2`, the same as h2:
```
ip addr del 10.1.0.4/24 dev eth1 && ip addr add 10.1.0.2/24 dev eth1
```
From h1, flush ARP and ping 10.1.0.2 a few times, flushing in between. What do you see in
the capture? Which host does h1 end up talking to, and is it consistent?

<details><summary>Hint</summary>

Two ARP replies come back for one request. h1 keeps whichever one it believes. Now try
`arping -D -I eth1 10.1.0.2` from h3. `-D` is *duplicate address detection*.
</details>

### E2. Duplicate MAC

Give h4 the same MAC as h2 (`02:00:00:00:00:02`). Run `bridge monitor fdb` on sw and
have h2 and h4 both ping h1. What happens to the switch's table entry for that MAC?
This is called **MAC flapping**. What would it do to traffic meant for h2?

### E3. Unplug a port

On sw: `ip link set eth3 nomaster`. What can h3 still reach? What does sw's FDB say about
h3's MAC after the ageing time passes?

### Preview: what about loops?

What would happen if two switches were connected by two cables, given that switches
flood broadcasts out every port? Think it through on paper. You'll build exactly this
(and the protocol that prevents disaster, Spanning Tree) in Module 5.

---

## Done when

From Module 1 in `CURRICULUM.md`. Answer these without notes:

- [ ] You can draw the encapsulation of an HTTP request from the application down to Ethernet.
- [ ] You can predict, and then confirm with tcpdump, the exact frames exchanged in a first ping between two hosts.
- [ ] You can explain why a switch floods unknown-unicast frames.

**Write your explanation** of the B2 frame sequence in `notes.md` as if teaching someone
else. Then `containerlab destroy --cleanup`.
