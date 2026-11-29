// Turns the guides' command boxes into small terminal windows, client-side, so the
// Markdown stays simple. For every `.cmd-line` (a command you type) and every `.anno`
// (annotated output), it works out which machine the prompt belongs to ("h1 ~" → h1,
// "$" → your computer), adds a title bar naming that machine in its own colour, and,
// for commands, a Copy button that copies just the command text without prompts.

const PROMPT = /^\s*(\$|[A-Za-z][\w-]*\s~)\s/

// "Where am I" mini-maps: each lab may have a map.json next to its topology file, giving
// every machine a position. Vite bundles them at build time, keyed by the lab's folder.
const MAPS = Object.fromEntries(
  Object.entries(import.meta.glob("../../labs/*/map.json", { eager: true, import: "default" })).map(
    ([path, map]) => [path.split("/").slice(-2, -1)[0], map],
  ),
)
const SVG_NS = "http://www.w3.org/2000/svg"

function currentMap() {
  const m = location.pathname.match(/\/labs\/([^/]+)\//)
  return m ? MAPS[m[1]] : null
}

function svgEl(name, attrs) {
  const el = document.createElementNS(SVG_NS, name)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v))
  return el
}

// One line of lab details for a machine: its IP and MAC on the lab interface, or a short
// note for machines without them (the switch, the reader's computer).
function describe(id, n, withName) {
  const name = id === "computer" ? "your computer" : id
  const bits = n.ip ? [n.ip, n.mac].filter(Boolean).join(" · ") : n.detail || ""
  return withName ? (bits ? `${name}: ${bits}` : name) : bits
}

// A small picture of the lab with one machine filled in: where the command runs.
function miniMap(map, activeId, label) {
  const [x0, y0, w, h] = map.viewBox
  const svg = svgEl("svg", { viewBox: `${x0} ${y0} ${w} ${h}`, class: "term-map", role: "img",
    "aria-label": `Where am I: ${label}, highlighted in the lab's topology` })
  const title = svgEl("title", {}); title.textContent = `You are here: ${label}`; svg.append(title)
  if (map.divider) svg.append(svgEl("line", { x1: map.divider, y1: 2, x2: map.divider, y2: h - 2, class: "tm-divider" }))
  for (const [a, b] of map.links || []) {
    const A = map.nodes[a], B = map.nodes[b]
    if (A && B) svg.append(svgEl("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: "tm-link" }))
  }
  for (const [id, n] of Object.entries(map.nodes)) {
    const on = id === activeId
    const cls = `tm-node${on ? " on" : ""}${n.shape === "computer" ? " pc" : ""}`
    const g = svgEl("g", { class: cls })
    const hover = svgEl("title", {})
    hover.textContent = describe(id, n, true)
    g.append(hover)
    if (n.shape === "switch") g.append(svgEl("rect", { x: n.x - 15, y: n.y - 9, width: 30, height: 18, rx: 3 }))
    else if (n.shape === "computer") g.append(svgEl("rect", { x: n.x - 12, y: n.y - 9, width: 24, height: 18, rx: 3 }))
    else g.append(svgEl("circle", { cx: n.x, cy: n.y, r: 10.5 }))
    const text = svgEl("text", { x: n.x, y: n.y + 3, "text-anchor": "middle" })
    text.textContent = n.shape === "computer" ? "you" : id
    g.append(text)
    svg.append(g)
  }
  return svg
}

// Fixed colours for the machines the labs use most; anything else gets a stable colour
// picked from the same palette by name, so "leaf1" is always the same colour too.
const FIXED = { computer: 0, h1: 1, h2: 2, h3: 3, h4: 4, sw: 5 }
const PALETTE = 6

function nodeOf(promptText) {
  const p = (promptText || "").trim()
  if (!p) return null
  if (p === "$") return { id: "computer", label: "your computer" }
  const name = p.replace(/\s*~$/, "")
  return { id: name, label: name }
}

function colourIndex(id) {
  if (id in FIXED) return FIXED[id]
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return 1 + (h % (PALETTE - 1))
}

function badge(node) {
  const b = document.createElement("span")
  b.className = "term-node"
  b.dataset.c = String(colourIndex(node.id))
  b.textContent = node.label
  return b
}

function dots() {
  const d = document.createElement("span")
  d.className = "term-dots"
  d.setAttribute("aria-hidden", "true")
  d.innerHTML = "<i></i><i></i><i></i>"
  return d
}

function commandText(el) {
  return el.innerText
    .split("\n")
    .filter((line) => PROMPT.test(line))
    .map((line) => line.replace(PROMPT, ""))
    .join("\n")
}

function copyButton(el) {
  const btn = document.createElement("button")
  btn.type = "button"
  btn.className = "term-copy"
  btn.textContent = "Copy"
  btn.setAttribute("aria-label", "Copy command")
  btn.addEventListener("click", async () => {
    const text = commandText(el)
    try {
      await navigator.clipboard.writeText(text)
      btn.textContent = "Copied"
    } catch {
      // Clipboard refused: select the text so the reader can copy it themselves.
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      btn.textContent = "Selected"
    }
    setTimeout(() => (btn.textContent = "Copy"), 1500)
  })
  return btn
}

function decorateCommands(root) {
  // Skip boxes inside interactive tools: Vue owns that markup.
  for (const el of root.querySelectorAll(".vp-doc .cmd-line:not([data-term])")) {
    if (el.closest(".tool")) continue
    el.dataset.term = "1"
    const node = nodeOf(el.querySelector(".pr")?.textContent)
    const wrap = document.createElement("div")
    wrap.className = "term"
    if (node) wrap.dataset.c = String(colourIndex(node.id))
    const bar = document.createElement("div")
    bar.className = "term-bar"
    bar.append(dots())
    if (node) bar.append(badge(node))
    const hasCommand = commandText(el).trim().length > 0
    if (hasCommand) bar.append(copyButton(el))
    wrap.append(bar)
    // "Where am I": beside the terminal on wide columns, above it on narrow ones (CSS).
    const map = currentMap()
    if (node && map && map.nodes[node.id]) {
      const row = document.createElement("div")
      row.className = "term-row"
      row.dataset.c = String(colourIndex(node.id))
      const where = document.createElement("figure")
      where.className = "term-where"
      const cap = document.createElement("figcaption")
      cap.innerHTML = `You are here: <b>${node.label}</b>`
      where.append(miniMap(map, node.id, node.label), cap)
      const details = describe(node.id, map.nodes[node.id], false)
      if (details) {
        const line = document.createElement("div")
        line.className = "term-addr"
        line.textContent = details
        where.append(line)
      }
      const outer = document.createElement("div")
      outer.className = "term-wrap"
      el.replaceWith(outer)
      outer.append(row)
      row.append(wrap, where)
    } else {
      el.replaceWith(wrap)
    }
    wrap.append(el)
  }
}

function decorateOutputs(root) {
  for (const box of root.querySelectorAll(".vp-doc .anno:not([data-term])")) {
    box.dataset.term = "1"
    const head = box.querySelector(":scope > .cmd")
    const pre = box.querySelector("pre")
    // Only label the window when every prompt in it belongs to one machine. A block that
    // shows several windows (it has "── window …" separators, or prompts from different
    // machines) gets no badge: a wrong label would be worse than none.
    const ids = new Set([...box.querySelectorAll("pre .pr")].map((p) => nodeOf(p.textContent)?.id).filter(Boolean))
    const several = ids.size > 1 || (pre && /──\s*window/i.test(pre.textContent))
    const node = !several && ids.size === 1 ? nodeOf(box.querySelector("pre .pr").textContent) : null
    if (node) box.dataset.c = String(colourIndex(node.id))
    if (head) {
      if (node) head.prepend(badge(node))
      head.prepend(dots())
    }
  }
}

export function decorateTerminals() {
  if (typeof document === "undefined") return
  decorateCommands(document)
  decorateOutputs(document)
}
