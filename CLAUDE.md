# network-engineering-curriculum

A self-paced network engineering course built around containerlab labs, published as a
VitePress site. `CURRICULUM.md` is the master plan. These are the course's conventions.
(Personal, per-checkout instructions may live in a gitignored `CLAUDE.local.md`.)

## How the course teaches

Write for a reader who is a true beginner: assumed to know nothing, skips nothing, and will
call out any gap. If something wasn't shown or explained earlier on the page, it can't be
referred to. Hint-driven "figure it out" exercises and open "explain why" questions about
untaught concepts lose this reader; the approach below is what works.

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
- **Part openers and closers.** Right under each `## Part N` heading, a `.part-goals` box ("In
  this part", 2–3 goals). At the end of each part, a `.takeaways` box (3–5 points) stating
  what the reader should now *understand* (mental models, not a list of commands), placed
  just before the part's closing checkpoint if it has one.
- **Checkpoints.** Break long guides into parts, and between parts add a `.checkpoint` box: a
  good place to stop, what state the lab is in, and the exact commands to resume later
  (including anything lost on `containerlab destroy`).
- **Illustrations show mechanisms.** Use many diagrams, but each must show something moving or
  changing (a frame's path, a table filling up, where traffic really goes), not decoration.
- **One command per command box**, each with its own prompt (`sw ~`, `h1 ~`, `$`). Never put two
  prompts in one box, and when commands go in different windows, give each its own labelled
  item ("Window 3 (h2)"). Several similar commands get a line like "Four separate commands.
  Type each one and press Enter."
- **References to other pages are links, never bare text** like "(Lab 00 step 10)": link to the
  exact step anchor (`../00-orientation/guide#s10`). Markdown links that start with `../` open
  in a new tab automatically (`markdown.config` in `.vitepress/config.mjs`); links written as
  raw HTML need `target="_blank" rel="noopener"` by hand. Same-lab links open normally.
- **Don't make the reader decode a reference to act on it.** If a step depends on an earlier
  idea (e.g. "make h1 forget"), say what and why in place, and link the earlier step for depth.
- **Only claim the reader saw something if a guide step showed it**, including references to
  earlier labs ("you saw X in Lab 00"). Check the earlier guide before writing the reference;
  otherwise explain the thing directly.
- Annotate output: say what to look at, and explicitly say what to ignore for now.
- Questions must say *where to look*. Never ask an open "why do you think…" question
  without pointing at the output that answers it.
- Hint-style `<details>` (hiding the *way* to do a task) and "explain it in your own words"
  come back gradually from about Module 3, once the foundations are in place.
- Software analogies (maps/lookups, distributed consensus, config-as-code) help readers with a
  programming background, but don't force them.
- Later guides build on earlier ones: reference the earlier step rather than re-teaching it.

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
- **A joke never replaces the reason.** If a line explains a choice ("h4 has no window"), state
  the actual reason plainly; a quip can follow it, never stand in for it.
- **Gotchas as titled callouts** with a concrete consequence ("If you do X, Y happens").

## Lab conventions

```
labs/NN-short-name/
  topology.clab.yml   # name: labNN (short, since containers are named clab-labNN-<node>)
  README.md           # objectives, diagram (ASCII or mermaid), deploy/destroy commands, file order
  guide.md            # the visual walkthrough, rendered by the VitePress site; read first
  EXERCISES.md        # practice: Task → Look back at → Success looks like → Check
  configs/            # starting configs (only what's not part of the exercise)
  notes.md            # the reader's notes TEMPLATE: headings matching EXERCISES.md, blanks only
```

- `notes.md` templates have one section per exercise with concrete blanks (a value, a small
  table, a "paste output here" block), a "What confused me" line in every section, and
  "Questions to ask" at the end. Never fill in answers.
- Lab 01 ("Build a Switch") follows the full approach above: recap, problem first,
  predictions, analogy limits, myths, checkpoints, cases, a simulator, a self-check. Use it
  as the reference for later labs. Labs that need a quiet network switch IPv6 off on lab
  interfaces in `exec` (`sysctl -w net.ipv6.conf.<if>.disable_ipv6=1`), explained in the guide.
- Guides must not use the user's real home network range in examples. Check the host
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
- **Terminal windows are automatic.** `theme/terminals.js` turns every `.cmd-line` into a dark
  terminal with a title-bar badge for its machine and a Copy button, and styles every `.anno`
  as a terminal too. It reads the machine from the prompt, so always write prompts as
  `<span class="pr">h1 ~ </span>` or `<span class="pr">$ </span>`. Machine colours are fixed
  (your computer, h1–h4, sw) and other names get a stable colour. An output block that shows
  several windows gets no badge, so mark the sections inside it with "── window N: … ──" lines.
- **"Where am I" mini-maps.** If a lab folder has a `map.json` (positions for each node, the
  links, an optional `divider` x for the lab's edge, and a `computer` node for the reader's own
  machine), every command terminal in that lab's guide gets a small map with its machine lit up and a
  "You are here" caption: beside the terminal when the content column is at least 760px wide,
  above it when narrower. Output blocks don't get maps (the command just above has one).
  Each node in `map.json` can also carry its lab `ip` and `mac` (or a short `detail` for nodes
  without them, like a switch or the reader's computer). The card shows the highlighted
  machine's line under "You are here", and hovering any machine on the map shows its own.
  Use the addresses as the topology file sets them up; keep it to lab interfaces. Use
  the same layout as the guide's topology diagram. `labs/01-ethernet-arp/map.json` is the model.
- Inside HTML blocks: **no blank lines** (markdown-it ends the block and the rest renders as
  Markdown). Inside `<pre>`, write an empty line as `<span></span>`. Keep headings as Markdown
  (`##` parts, `###` steps with `{#id}`, `####` subsections) so they appear in the outline.
- Check with `npm run docs:build` (fails on broken pages and dead links) and look at the result
  with `npm run docs:preview` (restart it after each rebuild; it caches file names).
  Headless screenshots work: `firefox --headless --window-size=1400,1000 --screenshot out.png URL`.
  If Firefox hangs on the preview server (it sometimes stops answering browsers while `curl`
  still works), serve the build with Python instead: symlink `.vitepress/dist` as
  `<dir>/network-engineering-curriculum`, run `python3 -m http.server` in `<dir>`, and open the
  `.html` file directly (e.g. `/network-engineering-curriculum/labs/01-ethernet-arp/guide.html`).
- Pushing to `main` deploys via `.github/workflows/deploy-site.yml`. The claude.ai artifact
  copy of the Lab 00 guide is retired; don't update it.

## Git

- `main` is the only long-lived branch. The repo is public, and `main` holds reusable material only:
  curriculum, labs, exercises, *blank* notes templates, and the site. It must stay clean enough
  for someone else to clone and start from scratch. Pushing to `main` redeploys the site.
- **Never commit filled-in `notes.md` files.** They're templates in this repo. Before changing
  files, check `git status`; if someone has uncommitted edits to a `notes.md`, don't overwrite
  or commit them, ask first.
- **Work on a branch and open a pull request; don't push to `main`.** Pushing to `main`
  redeploys the site, so changes land there only by merging a PR. On a PR, the workflow
  only builds the site (a check), and it deploys after the merge. Name branches after the
  work (e.g. `module-1-ethernet`). Small related edits can share one PR.
- If `gh auth status` fails, push the branch and give the user the link
  `https://github.com/dbrucknr/network-engineering-curriculum/pull/new/<branch>`.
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
- Images: `nicolaka/netshoot` and `ghcr.io/nokia/srlinux` download automatically; `ceos` needs
  a manual download and import (see `SETUP.md`); FRR is `quay.io/frrouting/frr`.
- Test every new lab before handing it over: deploy, run the exercise path (including the
  solution) via `docker exec`, then `containerlab destroy --cleanup`.
- Host config goes in the node's `exec:` list, so the lab is reproducible on every deploy.
- Use a predictable management subnet and clear interface naming; document the
  addressing plan in each README.

## Repo notes

- `quickstart/` is the original SR Linux + cEOS example from containerlab's docs. Leave it as is.
- Labs are tested with containerlab 0.82 on Linux.
