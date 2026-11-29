# Lab 01: Exercises

**Do the guide first:** [Build a Switch](guide.md). These exercises practice the same skills
with different hosts, and the last one adds an idea the guide doesn't cover. Keep the guide
open next to this page. Its **cheat sheet** lists every command.

## How each exercise works

- **Task:** what to do. Most exercises use only commands from the guide. Exercise 7 covers
  something new, so it includes full instructions.
- **Look back at:** the guide step that shows how.
- **Success looks like:** how to tell you got it right.
- **Check:** one question with exactly where to find the answer. Write it in `notes.md`.

Stuck after looking back at the guide? Write what you typed and what you saw under
"What confused me" in `notes.md`, then ask.

**Reset between exercises** (guide step 11): `bridge fdb flush dev br0 dynamic` on sw, and
`ip neigh flush dev eth1` on every host.

---

## Exercise 1: Rebuild the switch, one port short

**Task:** start a fresh lab, open your windows, and build the switch from memory, but attach
only **eth1, eth2 and eth4**. Leave eth3 out on purpose.

```bash
containerlab destroy --cleanup
containerlab deploy
```

Then, before testing anything, predict: which hosts can h3 reach? Then check by pinging
h1 from h3, and finally attach eth3 and ping again.

**Look back at:** guide steps 3, 5 and 11C.

**Success looks like:** `bridge link show` lists three ports, h3's ping fails with
`100% packet loss`, and after you attach eth3, `bridge link show` lists four ports and the
ping says `1 received`.

**Check:** while eth3 was left out, what did `ip neigh show dev eth1` on h3 say about
10.1.0.1? *(The word after the address.)*

---

## Exercise 2: The view from the bystanders

**Task:** this time h4 pings h3, and h1 and h2 are the bystanders.

1. Reset. Check that the MAC table is empty.
2. Start captures on **h1** and **h2** (`tcpdump -nn -e -i eth1`).
3. Before you run anything, write your prediction in `notes.md`: which frames will h1 see?
4. From your computer: `docker exec clab-lab01-h4 ping -c 1 10.1.0.3`
5. Check the MAC table.

**Look back at:** guide step 6.

**Success looks like:** h1 and h2 each see exactly one frame, the ARP question from
`02:00:00:00:00:04` to `ff:ff:ff:ff:ff:ff`.

**Check:** which two MACs are in the table afterward, and on which ports? Why isn't h1's MAC
there, even though h1's capture saw a frame? *(Rule 1 in guide step 6: what does the switch
learn from?)*

---

## Exercise 3: Time the forgetting

**Task:** set the ageing time to **20 seconds**, watch with `bridge monitor fdb` (from your
computer, with `-it`), send one ping from h2 to h3, and time how long the entries last.
Put the default back afterward.

**Look back at:** guide step 7.

**Success looks like:** two lines appear as the switch learns h2 and h3, then about 20
seconds later, two `Deleted … stale` lines.

**Check:** what number did you give `ageing_time` for 20 seconds, and what's the default in
minutes? *(The unit is hundredths of a second.)*

---

## Exercise 4: A different stranger

**Task:** repeat guide step 8 from **h2**, using the made-up neighbor `10.1.0.77` at
`02:00:00:00:00:77`. Watch from **h4** (from your computer:
`docker exec -it clab-lab01-h4 tcpdump -nn -e -i eth1`). Clean up afterward.

**Look back at:** guide step 8.

**Success looks like:** h4's capture shows ICMP echo requests addressed to
`02:00:00:00:00:77`, and `bridge fdb show br br0 dynamic` has no `…:77` entry.

**Check:** how many of the pings were flooded to h4? All of them, or just the first?
*(Count the lines in h4's capture.)*

---

## Exercise 5: Decode a frame by hand

**Task:** reset, then capture **one** frame on h3 with bytes (`tcpdump -nn -e -xx -c 1 -i eth1`)
while h4 pings h3. Fill in the table in `notes.md` from the hex alone, before reading
tcpdump's description line.

**Look back at:** guide step 9, and its "Reading hexadecimal in 30 seconds" box.

**Success looks like:** your table says the destination is `ff:ff:ff:ff:ff:ff`, the source is
`02:00:00:00:00:04`, the EtherType is `0806` (ARP), and the sender's IP is 10.1.0.4.

**Check:** the sender's IP appears as four bytes on the line starting `0x0010`. Which four,
and how do they turn into 10.1.0.4? *(The last two groups on that line.)*

---

## Exercise 6: Diagnose the mystery setups

Each setup is broken in one of the ways from guide step 11, but it doesn't say which.
Reset, run the setup, test, and use the guide's **symptom table** (end of step 11) to work
out the case. **Undo each one before the next.**

**Setup 1**
```
sw ~ ip link set eth2 nomaster
h2 ~ ping -c 2 -W 1 10.1.0.1
```

**Setup 2**
```
h3 ~ ip link set eth1 address 02:00:00:00:00:01
h1 ~ ping -c 1 10.1.0.2
h3 ~ ping -c 1 10.1.0.4
sw ~ bridge fdb show br br0 dynamic
```

**Setup 3**
```
h1 ~ ip addr del 10.1.0.1/24 dev eth1
h1 ~ ip addr add 10.1.0.3/24 dev eth1
h2 ~ ping -c 2 10.1.0.3
```

**Look back at:** guide step 11.

**Success looks like:** for each setup, you can name the case **and** the command whose
output proved it.

**Check:** for each setup, write the case letter (11A–11C), the one line of output that gave
it away, and the command that undoes it.

---

## Exercise 7: One box, two switches (new)

The guide never covered this, so here's the whole thing.

A single machine can run **more than one bridge**. Each bridge is a separate switch, with its
own ports and its own MAC table, and nothing connects one to the other. Split sw in two:
h1 and h2 on `br0`, h3 and h4 on a new `br1`.

```
sw ~ ip link add br1 type bridge
sw ~ ip link set br1 up
sw ~ ip link set eth3 master br1
sw ~ ip link set eth4 master br1
```

- The first two lines are guide step 5 again, with the name `br1`.
- `master br1` moves eth3 and eth4 from `br0` to `br1`. A port can only belong to one
  bridge at a time, so it leaves `br0` automatically.

Now `bridge link show` lists eth1 and eth2 as `master br0`, and eth3 and eth4 as `master br1`.

**Task:** before testing, predict which of these pings will work. Then test them:

| From | To | Prediction | Result |
|---|---|---|---|
| h1 | h2 (10.1.0.2) | | |
| h1 | h3 (10.1.0.3) | | |
| h3 | h4 (10.1.0.4) | | |

Then capture on h3 while h1 flushes its neighbor table and pings h2. Does h3 see h1's ARP
question this time?

**What's going on:** a broadcast is flooded out of every port *of the bridge it arrived on*,
and no further. So h1's "who has…?" reaches h2, and never reaches h3 or h4. The set of
machines a broadcast can reach is called a **broadcast domain**, and you just turned one
broadcast domain into two. All four hosts still think they're on the same street
(10.1.0.0/24), but h1 can no longer find h3's MAC, so h1 can't reach h3. Splitting one
physical switch into several separate ones is exactly what **VLANs** do, in Module 5.

**Success looks like:** h1 ↔ h2 and h3 ↔ h4 work, h1 → h3 fails, and h3's capture shows no
ARP question from h1.

**Check:** run `bridge fdb show br br1 dynamic`. Which MACs does `br1` know about? Is h1's
there? *(Each bridge has its own table.)*

**Undo it:**
```
sw ~ ip link set eth3 master br0
sw ~ ip link set eth4 master br0
sw ~ ip link del br1
```

(`ip link del` is the opposite of `ip link add`: it deletes an interface. A bridge you
delete releases any ports still attached to it.)

---

## Done when

You can do each of these without the guide (the cheat sheet is fine):

- [ ] Build a switch from a plain Linux box, and prove which ports belong to it
- [ ] Predict which hosts see each frame of a first ping, then confirm it
- [ ] Make the switch forget, and explain why switches forget at all
- [ ] Decode the Ethernet header of a frame from its bytes
- [ ] Name the broken case (11A–11C) from its symptoms
- [ ] Explain what a broadcast domain is, using your two-bridge setup

When you're done: `containerlab destroy --cleanup`, then on to Module 2.
