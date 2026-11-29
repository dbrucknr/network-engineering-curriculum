# Lab 00: Exercises

**Do the guide first:** [Connect Two Linux Hosts](guide.md). These exercises practice the same
skills with new addresses. Keep the guide open next to this page. Its **cheat sheet** at
the bottom lists every command.

## How each exercise works

- **Task:** what to do. Most exercises use only commands from the guide. Exercises 6
  and 7 cover things the guide doesn't, so they include full instructions.
- **Look back at:** the guide step that shows how.
- **Success looks like:** how to tell you got it right.
- **Check:** one question with exactly where to find the answer. Write it in `notes.md`.

Stuck after looking back at the guide? Write what you typed and what you saw under
"What confused me" in `notes.md`, then ask.

---

## Exercise 1: Fresh start

**Task:** remove anything left over from the guide and start the lab clean.

```bash
containerlab destroy --cleanup
containerlab deploy
```

- `destroy` stops and removes the lab's containers, and `deploy` builds them again.
- `--cleanup` also deletes containerlab's working folder (exercise 7 explains it). For now,
  it means "start completely fresh."
- Destroying the lab ends any shells you had open inside h1 or h2. Those windows drop back
  to your computer's `$` prompt. After `deploy`, open them again (guide step 2).

Then ping **h2** from your own computer, using its management address from the table.

**Look back at:** guide step 1.

**Success looks like:** the table shows two nodes, both `running`, and the ping says `3 received`.

**Check:** what is h2's management IP? *(Last column, row `clab-lab00-h2`.)*

---

## Exercise 2: Check the cable without entering any node

**Task:** prove that h1's and h2's `eth1` are one cable, running everything from your
own computer's terminal. Don't open a shell inside either node.

**Look back at:** guide step 2 (running one command with `docker exec`, without `-it`) and step 4.

**Success looks like:** in your table, each row's "other end" equals the other row's "own number."

**Check:** fill in the table in `notes.md` with your numbers.

---

## Exercise 3: A new street

**Task:** connect h1 and h2 on a *different* private street, `10.10.0.0/24`, with h1 as house
`.11` and h2 as house `.12`. Then ping in **both** directions.

1. On both h1 and h2, make sure `eth1` starts empty (guide step 12, the reset command).
2. Give each host its address. Use the guide's step 7 command as your template, and change
   only the address.
3. Ping h2 from h1, then h1 from h2.
4. Prove each ping used the lab cable.

**Look back at:** guide steps 6–9.

**Success looks like:**
- `ip -br addr show eth1` shows exactly one `10.10.0.x/24` address on each host.
- Both pings say `3 received`.
- `ip route get` for the other host's address says `dev eth1`, on both hosts.

**Check:** paste h2's `ip route` output into `notes.md`. Which line was added automatically
when you gave h2 its address? *(Look for `proto kernel` and `dev eth1`.)*

---

## Exercise 4: Watch it the other way round

**Task:** capture on **h1**, while **h2** forgets h1's MAC and sends one ping to h1.

**Look back at:** guide step 11. Swap h1 and h2 everywhere, and use the 10.10.0.x addresses
from exercise 3.

Before you run it, fill in the **prediction** in `notes.md`: what will the first line's
source MAC and destination MAC be? *(Hint: which machine asks the ARP question, and where
does an ARP question go?)*

**Success looks like:** the four lines from guide step 11: ARP question, ARP answer, echo
request, echo reply. Ignore tcpdump's two start-up lines, the second ARP pair that appears a
few seconds later, and the summary when you press Ctrl+C. Guide step 11's "Extra lines" box
explains all three.

**Check:** compare your prediction with the first line of the capture.

---

## Exercise 5: Diagnose the mystery setups

Each setup below is broken in one of the ways from guide step 12, but it doesn't say which.
For each one: reset both hosts, run the setup, try the ping, then use the guide's
**symptom table** (end of step 12) to work out which case it is.

**Setup 1**
```
h1 ~ ip addr add 10.10.0.11/24 dev eth1
h2 ~ ip addr add 10.10.0.12 dev eth1
h1 ~ ping -c 2 -W 1 10.10.0.12
```

**Setup 2**
```
h1 ~ ip addr add 10.10.0.11/24 dev eth1
h2 ~ ip addr add 10.10.1.12/24 dev eth1
h1 ~ ping -c 2 -W 1 10.10.1.12
```

**Setup 3**
```
h1 ~ ip addr add 10.10.0.11/24 dev eth0
h2 ~ ip addr add 10.10.0.12/24 dev eth1
h1 ~ ping -c 2 10.10.0.12
```

**Look back at:** guide step 12. You can also type each setup into the guide's step 13 tool
to check your answer.

**Success looks like:** for each setup, you can name the case **and** the command whose
output proved it.

**Check:** for each setup, write the case letter (12A–12E) and paste the one line of output
that gave it away.

**Before moving on, put the lab back in a working state.** Setup 3 left an address on h1's
`eth0`, and the reset only clears `eth1`, so remove it first:

```
h1 ~ ip addr del 10.10.0.11/24 dev eth0
```

Then reset both hosts' `eth1` and redo Exercise 3's setup (h1 `10.10.0.11/24`, h2
`10.10.0.12/24`, both on `eth1`). Exercise 6 starts from there.

---

## Exercise 6: Unplug the cable (new)

The guide didn't cover this, so here's the whole thing.

**Starting state:** Exercise 3's setup, with h1 at `10.10.0.11/24` and h2 at `10.10.0.12/24`,
both on `eth1`, and nothing on `eth0` but the management address. Check it with
`ip -br addr` on both hosts before you start.

**Task:** turn off h1's end of the cable and see what both ends report.

```
h1 ~ ip link set eth1 down
```

- `ip link set eth1` means "change a setting on interface eth1."
- `down` switches it off. It's the software version of pulling the plug. `up` switches it back on.

Now look at both ends:

```
h1 ~ ip -br link show eth1
eth1@if45        DOWN           aa:c1:ab:6a:fb:98 <BROADCAST,MULTICAST>

h2 ~ ip -br link show eth1
eth1@if44        DOWN           aa:c1:ab:62:bf:99 <NO-CARRIER,BROADCAST,MULTICAST,UP>
```

What to look at:
- h1 says `DOWN`, because you switched it off.
- h2 *also* says `DOWN`, even though nobody touched h2. Inside the angle brackets you'll
  see `UP`, meaning h2's end is still switched on, **and** `NO-CARRIER`, meaning "nothing
  on the other end." A real network port shows the same thing when the cable is unplugged
  at the far end.

Then:
1. Ping h1 from h2: `h2 ~ ping -c 2 -W 1 10.10.0.11`. It should fail with `100% packet loss`.
2. Switch it back on: `h1 ~ ip link set eth1 up`.
3. Check h2's `ip -br link show eth1` again. `NO-CARRIER` should be gone and it should say `UP`.
4. Ping again: `h2 ~ ping -c 2 10.10.0.11`. It should say `2 received`.

**Check:** paste h2's `ip -br link show eth1` from while h1's end was down. Which word in
the angle brackets tells you the problem is at the *other* end? *(Inside `< >`.)*

---

## Exercise 7: What a restart forgets (new)

The addresses you add with `ip addr add` live only in memory. Restart the lab and see:

```bash
containerlab destroy
containerlab deploy
```

- `destroy` stops and removes the lab's containers. `deploy` builds them again from
  `topology.clab.yml`.

Then run `ip -br addr show eth1` on h1. Your `10.10.0.11/24` address is **gone**. A
rebuilt container starts with only what the topology file sets up, and Lab 00's topology
sets up no lab addresses. (Lab 01's topology adds addresses automatically, so you won't
have to type them every time.)

containerlab also keeps a working folder, `clab-lab00/`, next to the topology file. It holds
files containerlab generates for the lab (later labs keep saved device settings there too).
`containerlab destroy --cleanup` deletes that folder as well, which is why `--cleanup` means
"start completely fresh."

**Check:** after the restart, run `ip route` on h1. Compare it with the routing table in
guide step 8. Which line is missing? *(The one ending in `dev eth1`. It came with the
address, so when the address went, it went too.)*

---

## Exercise 8: Keep a capture

**Task:** start a fresh lab, put h1 and h2 back on the street from Exercise 3 (h1 `10.10.0.11/24`,
h2 `10.10.0.12/24`), and this time save the capture **on h1** while **h2** pings h1.

1. On h1, start a capture that writes to `/tmp/ex8.pcap` and keeps only ARP and ping frames.
2. On h2, flush the neighbor table and send one ping to `10.10.0.11`.
3. Stop the capture on h1 and read the file back.
4. Copy the file to your computer, then destroy the lab.
5. Open your copy in Wireshark.

**Look back at:** guide step 11, "Keep a capture."

**Success looks like:** reading the file back on h1 shows four lines; after
`containerlab destroy --cleanup`, `ls -l ex8.pcap` on your computer still lists the file; Wireshark
shows four rows, the first with Destination `Broadcast`.

**Check:** in Wireshark, which row is the ping's reply, and which row does its Info column say
it answers? *(The words in parentheses at the end of that row.)*

---

## Done when

You can do each of these without the guide (the cheat sheet is fine):

- [ ] Deploy, inspect, and destroy the lab
- [ ] Show that two interfaces are one cable, using their numbers
- [ ] Put two hosts on a street you choose, ping both ways, and prove the pings used `eth1`
- [ ] Capture a ping and name each of the four lines
- [ ] Save a capture to a file, copy it to your computer before destroying the lab, and open it in Wireshark
- [ ] Name the broken case (12A–12E) from its symptoms

When you're done: `containerlab destroy --cleanup`, then on to Lab 01.
