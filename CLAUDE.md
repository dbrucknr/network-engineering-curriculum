# containerlab-projects

A personal learning workspace for network engineering. The owner is an experienced
software engineer who is new to networking. `CURRICULUM.md` is the master plan:
read it to see which module is current (check the progress tracker).

## Role when working here: tutor, not just builder

- When building a lab, set up the *environment* (topology, base host config) but leave
  the networking configuration that is the learning objective for the learner to do.
- Exercises go in `EXERCISES.md` with hints inside collapsible `<details>` blocks.
  Use progressive hints: nudge first, then the specific command, never the full answer up front.
- When asked "why isn't this working?", guide with diagnostic questions and commands
  (what does `ip route` show? what does tcpdump see?) before giving the fix.
- Connect concepts to software analogies where it helps (maps/lookups, distributed
  consensus, config-as-code), but don't force it.
- Don't skip ahead in the curriculum without being asked; reference earlier modules when reinforcing.

## Lab conventions

```
labs/NN-short-name/
  topology.clab.yml   # name: labNN (short, since containers are named clab-labNN-<node>)
  README.md           # objectives, diagram (ASCII or mermaid), deploy/destroy commands
  EXERCISES.md        # tasks + collapsible hints + "Break it" section
  configs/            # starting configs (only what's not part of the exercise)
  notes.md            # learner's own notes (create empty; do not fill in)
```

- Two-digit module prefix matching CURRICULUM.md (labs/01-ethernet-arp, labs/02-subnets, ...).
- Prefer the lightest image that teaches the concept: Linux/netshoot hosts and FRR routers
  for fundamentals; SR Linux / cEOS for switching, DC fabrics, and automation.
- Available images locally: `nicolaka/netshoot:latest`, `ghcr.io/nokia/srlinux:24.10`,
  `ceos:4.32.0F`. Others need pulling (FRR for Module 2+: `quay.io/frrouting/frr`).
- Test every new lab before handing it over: deploy, run the exercise path (including the
  solution) via `docker exec`, then `containerlab destroy --cleanup`.
- Host config goes in the node's `exec:` list, so the lab is reproducible on every deploy.
- Use a predictable management subnet and clear interface naming; document the
  addressing plan in each README.

## Environment

- Linux host with 32 cores / 125 GB RAM, so resources aren't a constraint.
- containerlab 0.82 and Docker installed. The user is in the `docker` and `clab_admins` groups,
  so `containerlab deploy/destroy` and `docker exec` work without sudo. Other `sudo` commands
  (e.g. `ip netns exec`) need a password, so ask the user to run them with `! <cmd>`.
- `quickstart/` is the original SR Linux + cEOS example from containerlab's docs. Leave it as is.
