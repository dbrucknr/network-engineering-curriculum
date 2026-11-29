// Turns the guides' command boxes into small terminal windows, client-side, so the
// Markdown stays simple. For every `.cmd-line` (a command you type) and every `.anno`
// (annotated output), it works out which machine the prompt belongs to ("h1 ~" → h1,
// "$" → your computer), adds a title bar naming that machine in its own colour, and,
// for commands, a Copy button that copies just the command text without prompts.

const PROMPT = /^\s*(\$|[A-Za-z][\w-]*\s~)\s/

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
    el.replaceWith(wrap)
    wrap.append(bar, el)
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
