# Lab 00: Exercises

Work through these in order. Try each one before opening a hint, and open the hints
one at a time. Write down what you discover in `notes.md` as you go.

---

## 1. Deploy and look around

Deploy the lab, then answer these questions:

1. How many containers were created, and what are they named?
2. What management IP did each node get?
3. What new directory appeared next to `topology.clab.yml`? Look inside it. What do
   you think `ansible-inventory.yml` and `topology-data.json` are for?

<details><summary>Hint 1</summary>

`containerlab deploy` prints a table when it finishes. `containerlab inspect` prints it again any time.
</details>

<details><summary>Hint 2</summary>

`docker ps` shows the same containers from Docker's point of view. containerlab is
"just" orchestrating Docker plus some Linux networking.
</details>

---

## 2. Get into every node

Get a shell or CLI on all four nodes. On each one, find the name of the interface that
connects to its neighbor, and check whether it's up.

<details><summary>Hint 1: Linux hosts</summary>

`ip link show` (or the short form `ip -br link`)
</details>

<details><summary>Hint 2: SR Linux</summary>

`show interface brief`. Notice that the topology file says `e1-1` but the CLI says `ethernet-1/1`.
Type `quit` to leave.
</details>

<details><summary>Hint 3: cEOS</summary>

`show interfaces status`. Here it's `Ethernet1`, even though the topology file says `eth1`.
</details>

**Takeaway:** every vendor names interfaces differently. containerlab translates between them
for you. You'll see the same physical concept under three names.

---

## 3. The "cable" is a veth pair

A veth pair is two virtual network interfaces joined back-to-back: whatever goes in one
end comes out the other. It's the software version of a patch cable. Each end lives in
a different container's network namespace (its own isolated network stack).

**Task:** prove that h1's `eth1` and h2's `eth1` are two ends of the same cable.

<details><summary>Hint 1</summary>

Run `ip -d link show eth1` on both hosts. Look at the `eth1@ifNN` part and the line that says `veth`.
</details>

<details><summary>Hint 2</summary>

`eth1@if23` means "my peer is interface index 23 in another namespace". Every interface
has an index (the number at the start of each line). Compare h1's peer index with h2's own
index for `eth1`, and the other way around.
</details>

**Bonus (needs sudo):** from the host, `ip netns list` shows the namespaces containerlab
created. Run `! sudo ip netns exec clab-lab00-h1 ip -br link` in the Claude prompt, or
without the `!` in your own terminal. That runs a command *in h1's network stack*
without entering the container.

---

## 4. Make h1 talk to h2

Right now h1 and h2 are cabled together but have no IP addresses on `eth1`.

**Task:** give them addresses so that `ping` works from h1 to h2 over `eth1`. You don't
need to understand subnets yet (that's Module 2). Put both in `192.168.0.0/24`.

<details><summary>Hint 1</summary>

The command family is `ip addr ...`. Each host needs a *different* address in the same range.
</details>

<details><summary>Hint 2</summary>

`ip addr add 192.168.0.1/24 dev eth1` on h1. What would you run on h2?
</details>

<details><summary>Hint 3</summary>

Verify with `ip -br addr`, then `ping -c 3 192.168.0.2` from h1. Then look at
`ip route`: a new route appeared by itself. Why do you think that is?
</details>

---

## 5. Watch the packets

This is the most important skill in the whole curriculum.

**Task A:** on h2, run a live capture on `eth1` while h1 pings it. Use `-nn` (don't
resolve names) and `-e` (show MAC addresses).

<details><summary>Hint</summary>

Terminal 1: `docker exec -it clab-lab00-h2 tcpdump -nn -e -i eth1`
Terminal 2: ping from h1. Press Ctrl+C to stop the capture.

You'll see more than just ICMP (ping). Note anything that isn't ICMP and write it in
`notes.md`. You'll understand it in Lab 01.
</details>

**Task B:** save a capture to a `.pcap` file and open it in Wireshark on your desktop.

<details><summary>Hint 1</summary>

`tcpdump -w /tmp/ping.pcap -i eth1` inside h2, then `docker cp clab-lab00-h2:/tmp/ping.pcap .`
</details>

<details><summary>Hint 2: live capture straight into Wireshark</summary>

```bash
docker exec clab-lab00-h2 tcpdump -U -nni eth1 -w - | wireshark -k -i -
```
(Install Wireshark first if needed: `sudo apt install wireshark`.)
</details>

In Wireshark, click a packet and expand each layer in the middle pane: Ethernet, IP, ICMP.
That stack of nested headers is called *encapsulation*, and it's the subject of Module 1.

---

## 6. The Linux toolbox

On h1, run each of these and write one sentence in `notes.md` on what it shows:

| Command | Shows |
|---|---|
| `ip -br addr` | ? |
| `ip -br link` | ? |
| `ip route` | ? |
| `ip neigh` | ? |
| `ss -tulpn` | ? |

You'll use these constantly. `ip neigh` will be the star of Lab 01.

---

## 7. Break it

1. On h1, run `ip link set eth1 down`. What does h2's `eth1` report now? Why does h2
   notice anything at all? (Think about what a real cable unplug looks like from the
   other end.)
2. Run `containerlab destroy`, then `containerlab deploy` again. Are your IP addresses
   from exercise 4 still there? What about any config you changed on srl or ceos?
3. Now run `containerlab destroy --cleanup` and deploy again. What's different?

<details><summary>Hint for 2</summary>

Linux host config made with `ip` commands lives only in memory. Where would you need to
put it for it to survive? Look at the topology file for Lab 01 for one answer (`exec:`).
</details>

<details><summary>Hint for 2 and 3: vendor routers</summary>

Network devices separate *running* config (live, in memory) from *startup* config
(saved, loaded at boot). A change only survives a restart once you save it: `save startup`
on SR Linux, `write memory` on cEOS. containerlab keeps the saved startup config in the
`clab-lab00/` directory. So what do you think `--cleanup` does to it?
</details>

---

## Done when

Check these against Module 0 in `CURRICULUM.md`:

- [ ] You can deploy, inspect, and destroy a lab from memory.
- [ ] You can explain what a veth pair is and how containerlab wires two nodes together.
- [ ] You can run tcpdump on a lab link and save a `.pcap` to open in Wireshark.

When you're done, `containerlab destroy --cleanup` and move on to Lab 01.
