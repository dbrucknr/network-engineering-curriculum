# Lab 00: My Notes

> One section per exercise. Fill in the blanks, and paste output where asked.
> "What confused me" is the most useful part: write anything you didn't follow,
> even if it seems small, and ask about it.

## Exercise 1: Deploy the lab

h2's management IP:

What confused me:

## Exercise 2: Get into each node

| Node | Lab interface name | Up? |
|---|---|---|
| h1 | | |
| h2 | | |
| srl | | |
| ceos | | |

What confused me:

## Exercise 3: Find both ends of the cable

| | Own number (start of line) | Other end (after `@if`) |
|---|---|---|
| h1 eth1 | | |
| h2 eth1 | | |

Which two cells hold the same number:

What confused me:

## Exercise 4: Give the hosts addresses and ping

h2's `ip route` after adding its address:

```
(paste)
```

`ip route get 192.168.0.1` on h2 says `dev`:

`ip route get 192.168.0.2` on h2: what's different, and why:

What confused me:

## Exercise 5: Watch the packets on the cable

**Prediction** (capturing on h1 while h2 pings h1):
- Source MAC of the first line:
- Destination MAC of the first line:

**Actual capture:**

```
(paste)
```

First line with h2's MAC as the destination, and why it comes after the ARP lines:

What confused me:

## Exercise 6: Break it and see what happens

h2's `ip -br link show eth1` while h1's end was down:

```
(paste)
```

h1's routes after the restart:

```
(paste)
```

What confused me:

## Questions to ask
