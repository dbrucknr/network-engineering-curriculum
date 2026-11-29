# containerlab-projects

A personal learning workspace for network engineering. The owner is an experienced
software engineer who is new to networking. `CURRICULUM.md` is the master plan:
read it to see which module is current (check the progress tracker).

## Role when working here: tutor, not just builder

The learner is a true beginner who had never touched a network config. In Lab 00,
hint-driven "figure it out" exercises left them lost: the exercises used concepts that
hadn't been taught yet, and asked open "explain why" questions they had no foundation for.
The approach below replaced that. Write for a reader who is assumed to know nothing,
skips nothing, and will call out any gap: if something wasn't shown or explained earlier
on the page, it can't be referred to.

- **Never use a concept before it's been explained.** Each lab's `guide.md` explains
  everything that lab needs. Lab 00's guide (`labs/00-orientation/guide.md`, published on the
  course site at https://dbrucknr.github.io/network-engineering-curriculum/labs/00-orientation/guide)
  covers interfaces, veth, MAC, IP addresses, prefixes and private ranges, routing tables,
  ARP, the ping sequence, and five broken configs. Later labs can build on earlier guides.
- **Never refer back to something the reader didn't do on the page** (for example, "earlier,
  your ping to X…"). Guides are read cold.
- **Define every name and term at first use**, including lab names (h1, h2, srl…), tools
  (Docker, containerlab) and words like "container" or "node". Show where names come from
  (e.g. walk through `topology.clab.yml` before deploying).
- **No meta sentences.** Don't describe how the material was written ("every command is
  explained", "less hand-holding", "nothing is used before it's explained"). Write only
  what helps the student do or understand the lab.
- **Explain an analogy before using it** (for example, introduce "street / house number" as
  a postal-address comparison before saying "the street").
- **Every command gets a breakdown:** each word or flag, what it means, and why you'd run it
  (the "Commands in this step" box in the guide).
- **Teach failure:** each guide includes common misconfigurations with the exact commands,
  real symptoms, a diagram of where the traffic actually goes, how to detect it, and the fix.
  Interactive predictors (like the guide's route-lookup and "will the ping work?" tools)
  are very effective, so include one where the logic allows.
- **Guide = walkthrough, EXERCISES.md = practice.** The guide shows each command with real
  output from a tested deploy and "what to look at" notes. EXERCISES.md repeats those skills
  with new values and less hand-holding: Task → Look back at (guide step) → Success looks
  like → Check (one question that says where to look). Anything the guide didn't cover gets
  a full explanation inside the exercise.
- **Problem first.** Introduce every device or mechanism by the problem it solves, and let the
  reader feel the problem (ideally by running into it in the lab) before the solution arrives.
  Each part of a guide should answer a question the previous part raised.
- **Concrete before abstract.** Show the thing working (or failing) first, then name it.
  Theory sections (e.g. the layer models) come after the reader has seen what they describe.
- **Analogies come with their limits.** After an analogy, add a short "Where this comparison
  breaks" line (`.aside.limit`) so it can't harden into a misconception.
- **Predict, then reveal.** Before a revealing command, ask the reader to predict the result,
  with the answer right there in a collapsed `<details class="predict">`. (These are fine from
  Lab 01 on; they differ from open "explain why" questions because the answer is immediate.)
- **Name misconceptions out loud** in a `.aside.myth` callout ("A switch doesn't need an IP
  address to switch"), so the reader recognizes them when they meet them.
- **Recap and self-check.** Open each guide with a short "From Lab NN you already know" recap
  (3–5 lines, linked), and close with a few self-check questions with collapsed answers.
- **Checkpoints.** Break long guides into parts, and between parts add a `.checkpoint` box: a
  good place to stop, what state the lab is in, and the exact commands to resume later
  (including anything lost on `containerlab destroy`).
- **Illustrations show mechanisms.** Use many diagrams, but each must show something moving or
  changing (a frame's path, a table filling up, where traffic really goes), not decoration.
- Annotate output: say what to look at, and explicitly say what to ignore for now.
- Questions must say *where to look*. Never ask an open "why do you think…" question
  without pointing at the output that answers it.
- Hint-style `<details>` (hiding the *way* to do a task) and "explain it in your own words"
  come back gradually from about Module 3, once the foundations are in place.
- **Reviewing notes:** give the one or two most important points, not a full list.
  Point out what's right. Be direct about mistakes, and explain them, rather than nudging
  in circles.
- When asked "why isn't this working?", walk through the relevant command and its output
  together, then fix it.
- When the learner is stuck after one round of nudging, explain directly.
- Connect concepts to software analogies where it helps (maps/lookups, distributed
  consensus, config-as-code), but don't force it.
- Don't skip ahead in the curriculum without being asked; reference earlier modules when reinforcing.

## Writing voice

Modeled on howtocodeit.com's Rust guides, adapted for absolute beginners:

- **Peer to peer.** Talk to the reader as "you", with contractions. Warm, direct, a little
  playful. Never condescending, and never mock the reader or their mistakes.
- **Light humor, aimed at the machines and the situation.** Switches that flood frames like
  an anxious mail carrier, a ping that "works" while doing nothing useful, a cable that is a
  pipe pretending to be a cable. Roughly one wry line every few paragraphs, and only where it
  helps a point stick. No dark hyperbole, no insider industry jokes, no emoji.
- **Rhythm:** explanatory paragraphs punctuated by a short verdict line ("That's the whole
  trick." / "Nothing. Not a thing."). Rhetorical questions are fine when the next sentence
  answers them.
- **Precise under the jokes.** Humor never replaces the exact term, command or number.
- **Gotchas as titled callouts** with a concrete consequence ("If you do X, Y happens").

## Lab conventions

```
labs/NN-short-name/
  topology.clab.yml   # name: labNN (short, since containers are named clab-labNN-<node>)
  README.md           # objectives, diagram (ASCII or mermaid), deploy/destroy commands, file order
  guide.md            # the visual walkthrough, rendered by the VitePress site; read first
  EXERCISES.md        # practice: Task → Look back at → Success looks like → Check
  configs/            # starting configs (only what's not part of the exercise)
  notes.md            # learner's notes TEMPLATE: headings matching EXERCISES.md, blanks only
```

- `notes.md` templates have one section per exercise with concrete blanks (a value, a small
  table, a "paste output here" block), a "What confused me" line in every section, and
  "Questions to ask" at the end. Never fill in answers.
- Lab 01 ("Build a Switch") follows the full approach above: recap, problem first,
  predictions, analogy limits, myths, checkpoints, cases, a simulator, a self-check. Use it
  as the reference for later labs. Labs that need a quiet network switch IPv6 off on lab
  interfaces in `exec` (`sysctl -w net.ipv6.conf.<if>.disable_ipv6=1`), explained in the guide.
- Guides must not use the learner's real home network range in examples. Check the host
  with `ip -br addr` before choosing example ranges. A misconfigured lab packet can escape
  to the host through the default route and reach real devices.

## The course site (VitePress)

- The site is built from the repo's Markdown: `CURRICULUM.md`, and each lab's `README.md`
  (served as the lab's index page), `guide.md` and `EXERCISES.md`. `index.md` is the home page.
  The root `README.md`, `CLAUDE.md`, every `notes.md`, `quickstart/` and unfinished labs are
  excluded in `.vitepress/config.mjs`. Add each new lab to the sidebar there.
- Guides are Markdown with raw HTML blocks for the guide components, styled by
  `.vitepress/theme/custom.css`: `.cmds` (command breakdowns), `.anno` (annotated output),
  `.case` (broken configs), `.aside` (callouts), inline SVG figures. Interactive tools are Vue
  components in `.vitepress/theme/components/`, registered in `theme/index.js`.
- Inside HTML blocks: **no blank lines** (markdown-it ends the block and the rest renders as
  Markdown). Inside `<pre>`, write an empty line as `<span></span>`. Keep headings as Markdown
  (`##` parts, `###` steps with `{#id}`, `####` subsections) so they appear in the outline.
- Check with `npm run docs:build` (fails on broken pages and dead links) and look at the result
  with `npm run docs:preview` (restart it after each rebuild; it caches file names).
  Headless screenshots work: `firefox --headless --window-size=1400,1000 --screenshot out.png URL`.
- Pushing to `main` deploys via `.github/workflows/deploy-site.yml`. The claude.ai artifact
  copy of the Lab 00 guide is retired; don't update it.

## Git

- `main` is the only long-lived branch. The repo is public, and `main` holds reusable material only:
  curriculum, labs, exercises, *blank* notes templates, and the site. It must stay clean enough
  for someone else to clone and start from scratch. Pushing to `main` redeploys the site.
- A `journal` branch for the learner's notes existed briefly and was deleted on 2026-11-28
  before any notes were written. **Never commit filled-in `notes.md` files to `main`.** When
  the learner starts writing notes they want to keep, ask where to keep them (for example, a
  separate private repo).
- Before changing files, check `git status`. If the learner has uncommitted edits to a
  `notes.md`, don't overwrite or commit them; ask first.
- **Work on a branch and open a pull request; don't push to `main`.** Pushing to `main`
  redeploys the site, so changes land there only by merging a PR. On a PR, the workflow
  only builds the site (a check), and it deploys after the merge. Name branches after the
  work (e.g. `module-1-ethernet`). Small related edits can share one PR.
- `gh` may not be logged in. If `gh auth status` fails, push the branch and give the user
  the link `https://github.com/dbrucknr/network-engineering-curriculum/pull/new/<branch>`.
- Never merge a PR yourself unless the user asks.

## More lab conventions

- Two-digit module prefix matching CURRICULUM.md (labs/01-ethernet-arp, labs/02-subnets, ...).
- Prefer the lightest image that teaches the concept: Linux/netshoot hosts and FRR routers
  for fundamentals; SR Linux / cEOS for switching, DC fabrics, and automation.
- **Vendor-neutral curriculum, Arista cEOS as the worked example.** Write concepts in generic
  terms; don't frame the course as Arista-focused. Modules 0–2 are Linux-only (Module 2's router
  is a Linux box with forwarding on). From Module 3, routers and switches are cEOS: teach the
  concept first, then show it on EOS, and note where other vendors differ when it matters.
  FRR (Modules 4, 7) and SR Linux (Module 8) appear only as short comparisons.
- Module 3's lab introduces network operating systems properly: what a NOS is, SSH login,
  the CLI, running vs saved config, interface naming. (Vendor devices were removed from
  Lab 00 on 2026-11-28 because they were unused there and cEOS needs a manual download.)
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
