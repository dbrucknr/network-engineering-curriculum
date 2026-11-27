# Lab 00: Exercises

**Before you start:** read the primer, *How h1 reaches h2*. It's in this repo at
[`docs/primer.html`](../../docs/primer.html): open it in a browser with
`xdg-open docs/primer.html` from the repo root. Every exercise below points to the
primer section that explains it.

## How each exercise works

1. **Watch.** You get the exact command, real output from this lab, and what to look at.
   Run the same command yourself and compare. Your numbers (indexes, MACs, management
   IPs) will be different, but the shape will match.
2. **Your turn.** A small variation for you to do, with a description of what success looks like.
3. **Check.** One question, with exactly where in the output to find the answer.
   Write the answer in `notes.md`.

If your output doesn't look like what's described, that's useful information.
Write down what you saw and ask.

---

## Exercise 1: Deploy the lab

**Goal:** start the lab and find out what was created.

### Watch

From this directory (`labs/00-orientation/`):

```bash
containerlab deploy
```

It finishes with a table like this one (trimmed):

```
│ clab-lab00-ceos │ arista_ceos                 │ running │ 172.20.20.2 │
│ clab-lab00-h1   │ linux                       │ running │ 172.20.20.3 │
│ clab-lab00-h2   │ linux                       │ running │ 172.20.20.4 │
│ clab-lab00-srl  │ nokia_srlinux               │ running │ 172.20.20.5 │
```

What to look at:
- **Column 1, Name.** Each node is a Docker container named `clab-<lab name>-<node name>`.
  You'll type these names a lot.
- **Column 2, Kind/Image.** What kind of device it is. `linux` = a plain Linux host,
  `nokia_srlinux` and `arista_ceos` = router/switch operating systems from two vendors.
- **Column 4, IPv4 address.** Each node's **management** address. That's the network
  *you* use to reach the nodes, not the lab network. (Primer §1)

containerlab also created a directory called `clab-lab00/`. It holds containerlab's working
files: inventory files for automation tools (Module 9) and each router's saved configuration.
You don't need to open it now.

### Your turn

Run `containerlab inspect`. It prints the same table again, so you can use it any time.

### Check

What is h2's management IP? *(Column 4, row `clab-lab00-h2`.)*

---

## Exercise 2: Get into each node

**Goal:** open a shell on each node and see its interfaces. (Primer §2)

### Watch

On the Linux hosts, `docker exec` starts a shell inside the container:

```bash
docker exec -it clab-lab00-h1 zsh
```

Your prompt changes to `h1 ~`, meaning you're inside h1. Now list its interfaces:

```
h1 ~ ip -br link
lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP>
eth0@if41        UP             56:1e:ae:c3:a3:4e <BROADCAST,MULTICAST,UP,LOWER_UP>
eth1@if45        UP             aa:c1:ab:6a:fb:98 <BROADCAST,MULTICAST,UP,LOWER_UP>
```

What to look at:
- **Column 1, the interface names.** `lo` = the machine talking to itself. `eth0` = the
  management network. `eth1` = the lab cable. Ignore the `@if…` part until Exercise 3.
- **Column 2, the state.** `UP` means switched on and connected.

Type `exit` to leave h1.

### Your turn

1. Do the same for **h2**. You should see the same three interface names.
2. Get into the **SR Linux** router. It uses SSH instead of `docker exec`:
   ```bash
   ssh admin@clab-lab00-srl        # password: NokiaSrl1!
   ```
   Then run `show interface brief`. Find the row for `ethernet-1/1`: that's its lab cable.
   Type `quit` to leave.
3. Get into the **cEOS** router:
   ```bash
   ssh admin@clab-lab00-ceos       # password: admin
   ```
   Then run `show interfaces status`. Find the row for `Et1`. Type `exit` to leave.

Every vendor names interfaces differently, even though they're the same idea:

| Node | Name in the topology file | Name inside the device |
|---|---|---|
| h1, h2 (Linux) | `eth1` | `eth1` |
| srl (Nokia) | `e1-1` | `ethernet-1/1` |
| ceos (Arista) | `eth1` | `Ethernet1` (shown as `Et1`) |

### Check

Is the lab interface up on all four nodes? *(Linux: column 2 of `ip -br link`. SR Linux:
the "Oper State" column. cEOS: the "Status" column, where `connected` means up.)*

---

## Exercise 3: Find both ends of the cable

**Goal:** see for yourself that h1's `eth1` and h2's `eth1` are two ends of one cable.
(Primer §3: read this one first, it explains veth pairs.)

### Watch

You can run a single command inside a node from your own terminal, without opening a
shell, by putting it after `docker exec <name>`:

```
$ docker exec clab-lab00-h1 ip -d link show eth1
44: eth1@if45: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 9500 ...
    link/ether aa:c1:ab:6a:fb:98 brd ff:ff:ff:ff:ff:ff ...
    veth ...
```

What to look at, **only the first line**:
- `44:` is **this interface's own number**.
- `@if45` is **the number of the other end of the cable**.

```
$ docker exec clab-lab00-h2 ip -d link show eth1
45: eth1@if44: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 9500 ...
```

h2's interface *is* number 45, and it says its other end is number 44, which is h1's. They
point at each other, so they're the same cable. Everything after the first line can be
ignored for this exercise.

### Your turn

Run both commands yourself and fill in this table in `notes.md` with **your** numbers
(they'll be different from 44 and 45):

| | Own number (start of line) | Other end (after `@if`) |
|---|---|---|
| h1 eth1 | | |
| h2 eth1 | | |

You've succeeded if each row's "other end" equals the other row's "own number."

### Check

In your table, which two cells hold the same number? Draw arrows between them if it helps.

---

## Exercise 4: Give the hosts addresses and ping

**Goal:** make h1 and h2 talk across the lab cable. (Primer §5 and §6)

### Watch: h1 before

```
h1 ~ ip -br addr
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0@if41        UP             172.20.20.3/24 3fff:172:20:20::3/64 fe80::.../64
eth1@if45        UP             fe80::a8c1:abff:fe6a:fb98/64
```

`eth1` has only a `fe80::` address. That's IPv6, created automatically, and you can ignore it.
There's no `192.168.…` address yet.

```
h1 ~ ip route
default via 172.20.20.1 dev eth0
172.20.20.0/24 dev eth0 proto kernel scope link src 172.20.20.3
```

Two routes, both through `eth0`. **Nothing mentions eth1**, so right now h1 has no way to
send anything out of its lab cable.

### Watch: add an address to h1

```
h1 ~ ip addr add 192.168.0.1/24 dev eth1
```

Read it as: *"add the address 192.168.0.1, on a /24 network, to the interface eth1."*

```
h1 ~ ip -br addr show eth1
eth1@if45        UP             192.168.0.1/24 fe80::a8c1:abff:fe6a:fb98/64

h1 ~ ip route
default via 172.20.20.1 dev eth0
172.20.20.0/24 dev eth0 proto kernel scope link src 172.20.20.3
192.168.0.0/24 dev eth1 proto kernel scope link src 192.168.0.1     ← new
```

What to look at:
- The address now appears on `eth1`.
- **A third route appeared, and you didn't add it.** `proto kernel` means Linux added it
  itself. Because you said h1's network is `192.168.0.0/24`, Linux concluded "every
  192.168.0.x address is reachable directly out of eth1." (Primer §6)

### Watch: a ping that fails, and why

h2 doesn't have an address yet. Watch what happens if h1 pings it anyway:

```
h1 ~ ping -c 2 192.168.0.2
2 packets transmitted, 0 received, 100% packet loss

h1 ~ ip neigh show dev eth1
192.168.0.2 INCOMPLETE
```

h1 asked the cable "who has 192.168.0.2?" and nobody answered. `INCOMPLETE` means
"I asked for this MAC address but never got one." (Primer §7)

### Your turn

1. **On h2**, add the address `192.168.0.2/24` to `eth1`. Use the h1 command as your template.
2. **On h2**, run `ip -br addr show eth1`. You should see `192.168.0.2/24` and **only**
   that `192.168.…` address. If you see two, one was added by mistake, so ask.
3. **On h2**, run `ip route`. You should see a new `192.168.0.0/24 dev eth1` line ending in
   `src 192.168.0.2`.
4. **On h1**, ping **h2's** address:
   ```
   h1 ~ ping -c 3 192.168.0.2
   ```
   You should see `3 received`. (If the first one fails and the rest succeed, that's fine:
   the first ping was waiting for ARP.)

> **The most common mistake** is pinging *your own* address, `192.168.0.1` from h1. It
> always works, because the packet never leaves the machine. Check with
> `ip route get <address>`: if it says `local … dev lo`, you're pinging yourself.

### Check

On **h2**, run `ip route get 192.168.0.1`. Which interface does it say? *(The word after
`dev`.)* It should be `eth1`. Then run `ip route get 192.168.0.2` on h2. What's different, and why?

---

## Exercise 5: Watch the packets on the cable

**Goal:** see the actual frames a ping puts on the cable. (Primer §8: read this section first.)

### Watch

You need two terminals.

**Terminal 1:** start a capture on h2's lab interface:
```bash
docker exec -it clab-lab00-h2 tcpdump -nn -e -i eth1
```

**Terminal 2:** on h1, make it forget h2's MAC address, then send exactly one ping:
```bash
docker exec clab-lab00-h1 sh -c 'ip neigh flush dev eth1; ping -c 1 192.168.0.2'
```

Terminal 1 shows (lengths trimmed):
```
aa:c1:ab:6a:fb:98 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806): Request who-has 192.168.0.2 tell 192.168.0.1
aa:c1:ab:62:bf:99 > aa:c1:ab:6a:fb:98, ethertype ARP (0x0806): Reply 192.168.0.2 is-at aa:c1:ab:62:bf:99
aa:c1:ab:6a:fb:98 > aa:c1:ab:62:bf:99, ethertype IPv4 (0x0800): 192.168.0.1 > 192.168.0.2: ICMP echo request
aa:c1:ab:62:bf:99 > aa:c1:ab:6a:fb:98, ethertype IPv4 (0x0800): 192.168.0.2 > 192.168.0.1: ICMP echo reply
```

What to look at, one line per step in the primer's ping diagram:
1. h1's MAC `>` **everyone** (`ff:ff:ff:ff:ff:ff`): the ARP question.
2. h2's MAC `>` h1's MAC: the ARP answer, containing h2's MAC.
3. h1 `>` h2: the ping (`ICMP echo request`).
4. h2 `>` h1: the reply (`ICMP echo reply`).

Press Ctrl+C in Terminal 1 to stop the capture.

### Your turn

Do it **the other way round**: capture on **h1**, and have **h2** flush its neighbor table
and ping h1 (`192.168.0.1`).

Before you run it, fill in your prediction in `notes.md`: what will the source MAC of the
**first** line be, and what will the destination MAC be? Then run it and compare.

### Check

In your capture, which line contains **h2's** MAC address as the destination for the first
time, and why does that line come after the ARP lines? *(Look at the right-hand MAC address on each line.)*

### Optional: open it in Wireshark

Wireshark shows the same capture in a point-and-click window, with each layer expandable.
```bash
docker exec clab-lab00-h2 tcpdump -U -nni eth1 -w - | wireshark -k -i -
```
(Install it first if needed: `sudo apt install wireshark`.) Click a ping packet and expand
"Ethernet II", then "Internet Protocol", then "ICMP". Those are the three nested boxes from
the primer's encapsulation picture.

---

## Exercise 6: Break it and see what happens

**Goal:** learn what failure looks like, so you can recognize it later.

### Watch: unplug the cable

```
h1 ~ ip link set eth1 down
```

This turns off h1's end of the cable, like pulling the plug. Now look at **both** ends:

```
h1 ~ ip -br link show eth1
eth1@if45        DOWN           aa:c1:ab:6a:fb:98 <BROADCAST,MULTICAST>

h2 ~ ip -br link show eth1
eth1@if44        DOWN           aa:c1:ab:62:bf:99 <NO-CARRIER,BROADCAST,MULTICAST,UP>
```

What to look at:
- h1 says `DOWN`, because you turned it off.
- h2 also says `DOWN`, even though nobody touched h2. Inside the angle brackets it says
  `UP` (h2's side is switched on) **and** `NO-CARRIER`, meaning "nothing on the other end."
  It's the same as a real network port when you unplug the cable at the far end.

### Your turn

1. With h1's `eth1` still down, ping h1 from h2. You should see `100% packet loss`.
2. Turn it back on: `ip link set eth1 up` on h1. Check h2's `ip -br link show eth1` again.
   It should say `UP`, and `NO-CARRIER` should be gone.
3. Ping again. It should work.

### Watch: what a restart forgets

The addresses you added with `ip addr add` live only in memory. Restart the lab:
```bash
containerlab destroy
containerlab deploy
```
Then run `ip -br addr show eth1` on h1. The `192.168.0.1/24` address is **gone**. When a
container restarts, its network settings start from scratch. (Lab 01 adds addresses
automatically on every deploy, using the topology file.)

Vendor routers behave differently. Their settings survive a restart **if you saved them**
(`save startup` on SR Linux, `write memory` on cEOS). containerlab keeps saved settings in
the `clab-lab00/` directory. `containerlab destroy --cleanup` deletes that directory too, so
`--cleanup` means "start completely fresh."

### Check

After the restart, which routes does h1's `ip route` show? Compare with the
"h1 before" output at the start of Exercise 4.

---

## Done when

You can do each of these without looking at this file (looking at the primer's cheat sheet is fine):

- [ ] Deploy, inspect, and destroy the lab.
- [ ] Show that two interfaces are the two ends of one cable, using their index numbers.
- [ ] Give two hosts addresses, ping across the cable, and prove the ping used `eth1`.
- [ ] Capture a ping with tcpdump and point out the ARP question, the ARP answer, the ping, and the reply.

When you're done: `containerlab destroy --cleanup`, then on to Lab 01.
