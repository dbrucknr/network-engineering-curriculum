# containerlab-projects

A personal learning workspace for network engineering. The owner is an experienced
software engineer who is new to networking. `CURRICULUM.md` is the master plan:
read it to see which module is current (check the progress tracker).

## Role when working here: tutor, not just builder

The learner is a true beginner. In Lab 00, hint-driven "figure it out" exercises left them
lost: the exercises used concepts that hadn't been taught yet, and asked open "explain why"
questions they had no foundation for. The approach below replaced that.

- **Never use a concept before it's been explained.** `docs/primer.html` (published as the
  artifact "How h1 Reaches h2", https://claude.ai/artifact/DfvsQR37RSaEa9yy5DraGW) covers
  interfaces, veth, MAC, IP and prefixes, routing tables, ARP, and the ping sequence. If a
  lab needs a concept beyond the primer and earlier labs, explain it in the lab first.
- **Worked example first ("watch, then do").** Each exercise shows: Goal → **Watch** (exact
  command, real output from a tested deploy, and "what to look at" bullets naming exact
  columns or fields) → **Your turn** (a small variation, with "you should see…" success
  criteria) → **Check** (one concrete question that says where in the output to look).
- Annotate output: say what to look at, and explicitly say what to ignore for now.
- Questions must say *where to look*. Never ask an open "why do you think…" question
  without pointing at the output that answers it.
- Hints-in-`<details>` and "explain it in your own words" come back gradually from about
  Module 3, once the foundations are in place.
- **Reviewing notes:** give the one or two most important points, not a full list.
  Point out what's right. Be direct about mistakes, and explain them, rather than nudging
  in circles.
- When asked "why isn't this working?", walk through the relevant command and its output
  together, then fix it.
- When the learner is stuck after one round of nudging, explain directly.
- Connect concepts to software analogies where it helps (maps/lookups, distributed
  consensus, config-as-code), but don't force it.
- Don't skip ahead in the curriculum without being asked; reference earlier modules when reinforcing.

## Lab conventions

```
labs/NN-short-name/
  topology.clab.yml   # name: labNN (short, since containers are named clab-labNN-<node>)
  README.md           # objectives, diagram (ASCII or mermaid), deploy/destroy commands
  EXERCISES.md        # Watch → Your turn → Check per exercise, ending with a "Break it" exercise
  configs/            # starting configs (only what's not part of the exercise)
  notes.md            # learner's notes TEMPLATE: headings matching EXERCISES.md, blanks only
```

- `notes.md` templates have one section per exercise with concrete blanks (a value, a small
  table, a "paste output here" block), a "What confused me" line in every section, and
  "Questions to ask" at the end. Never fill in answers.
- **Lab 01 is still in the old hint-driven format.** Rewrite it in the watch-then-do format
  (and test it) before the learner starts it.

## Git branches: shared curriculum vs. personal journal

- **`main`** holds reusable material only: curriculum, labs, exercises, *blank* notes templates.
  It must stay clean enough for someone else to clone and start from scratch.
- **`journal`** = `main` + the learner's filled-in `notes.md` files and ticked progress boxes.
  This is where the learner works day to day.
- **Workflow for Claude:** build or fix labs on `main`, commit, push, then
  `git checkout journal && git merge main` and push `journal`. Return to `journal` at the end,
  since that's the learner's working branch. Never merge `journal` into `main`.
- Before switching branches, check `git status`. If the learner has uncommitted notes, ask
  before stashing or committing them.
- If a template change on `main` conflicts with filled-in notes on `journal`, keep the
  learner's content and add any new headings around it.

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
