<script setup>
// Guide step 8: which of h1's routes wins for a destination (same logic as `ip route get`).
import { ref, computed } from "vue"
import { esc, parse, inNet, bin, grp } from "../ip.js"

const ROUTES = [
  { net: "192.168.0.1", len: 32, dev: "lo", shown: "192.168.0.1 (local)", why: "h1's own address" },
  { net: "172.20.20.3", len: 32, dev: "lo", shown: "172.20.20.3 (local)", why: "h1's own management address" },
  { net: "127.0.0.0", len: 8, dev: "lo", shown: "127.0.0.0/8 (local)", why: "loopback range" },
  { net: "192.168.0.0", len: 24, dev: "eth1", shown: "192.168.0.0/24", why: "the lab street" },
  { net: "172.20.20.0", len: 24, dev: "eth0", shown: "172.20.20.0/24", why: "the management street" },
  { net: "0.0.0.0", len: 0, dev: "eth0", shown: "default via 172.20.20.1", why: "everything else" },
]
const PRESETS = [
  ["192.168.0.2", "192.168.0.2 · h2"],
  ["192.168.0.1", "192.168.0.1 · h1 itself"],
  ["192.168.0.200", "192.168.0.200"],
  ["192.168.5.2", "192.168.5.2"],
  ["172.20.20.1", "172.20.20.1 · your computer"],
  ["8.8.8.8", "8.8.8.8 · the internet"],
]

const dst = ref("192.168.0.2")
const d = computed(() => parse(dst.value))

const rows = computed(() => {
  if (d.value === null) return []
  return ROUTES.map((r) => ({ ...r, hit: inNet(d.value, parse(r.net), r.len) }))
})
const win = computed(() => rows.value.filter((r) => r.hit).sort((a, b) => b.len - a.len)[0] || null)

const verdict = computed(() => {
  const w = win.value
  if (!w) return ""
  const ip = esc(dst.value.trim())
  if (w.dev === "lo") return `<b>${ip}</b> is h1's own address. It's delivered through <b>lo</b> and never leaves h1.`
  if (w.dev === "eth1") return `<b>${ip}</b> is on h1's street (192.168.0.x). It goes out <b>eth1</b>, onto the lab cable.`
  if (w.len === 24) return `<b>${ip}</b> is on the management street. It goes out <b>eth0</b>, not the lab cable.`
  return `Nothing more specific matches <b>${ip}</b>, so the default wins: out <b>eth0</b> to 172.20.20.1. Not the lab cable.`
})

const bits = computed(() => {
  if (d.value === null) return ""
  const db = bin(d.value), nb = bin(parse("192.168.0.0"))
  let line = ""
  for (let i = 0; i < 32; i++) {
    if (i && i % 8 === 0) line += " "
    if (i < 24) line += db[i] === nb[i] ? `<span class="hit">${db[i]}</span>` : `<span class="miss">${db[i]}</span>`
    else line += `<span class="rest">${db[i]}</span>`
  }
  const match = inNet(d.value, parse("192.168.0.0"), 24)
  return (
    `<div class="row">destination     ${line}</div>` +
    `<div class="row">192.168.0.0/24  <span class="hit">${grp(nb).slice(0, 26)}</span><span class="rest">${grp(nb).slice(26)}</span></div>` +
    `<div class="row note">${
      match
        ? "In binary: the first 24 bits (amber, the street) are identical, so it's on the lab street. The last 8 (grey) are the house number and don't matter for this decision."
        : "In binary: the underlined bits differ inside the first 24 (the street), so it's not on the lab street."
    }</div>`
  )
})
</script>

<template>
  <div class="tool">
    <span class="title">Try it: which route would h1 use?</span>
    <p class="hint">Uses h1's routes from above. It does the same calculation as <code>ip route get</code>.</p>
    <div class="tool-row">
      <label for="rt-dst">h1 sends to</label>
      <input id="rt-dst" v-model="dst" class="ip" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="rt-dst-err" />
    </div>
    <div class="presets" role="group" aria-label="Example destinations">
      <button v-for="[ip, label] in PRESETS" :key="ip" type="button" class="mono" @click="dst = ip">{{ label }}</button>
    </div>
    <p v-if="d === null" id="rt-dst-err" class="err">Type an IPv4 address: four numbers from 0 to 255 separated by dots.</p>
    <template v-else>
      <p class="verdict" aria-live="polite" v-html="verdict"></p>
      <div class="tbl">
        <table class="rt">
          <thead><tr><th>h1's route</th><th>Goes out</th><th>Matches?</th></tr></thead>
          <tbody>
            <tr v-for="r in rows" :key="r.shown" :class="{ win: r === win }">
              <td><code>{{ r.shown }}</code><br /><small class="sub">{{ r.why }} · prefix length {{ r.len }}</small></td>
              <td><code>{{ r.dev }}</code></td>
              <td :class="r.hit ? 'yes' : 'no'">{{ r.hit ? "yes" : "no" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="bits" aria-label="Bit-by-bit comparison of the destination with the lab street" v-html="bits"></div>
    </template>
  </div>
</template>
