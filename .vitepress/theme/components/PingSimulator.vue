<script setup>
// Guide step 13: will h1's ping reach h2? Walks through the same rules as guide step 12.
import { reactive, computed } from "vue"
import { esc, parse, net, fmt, inNet, bcast, isPrivate, mask } from "../ip.js"

const MGMT = { h1: parse("172.20.20.2"), h2: parse("172.20.20.3"), net: parse("172.20.20.0") }
const PRESETS = [
  ["good", "Correct setup", ["192.168.0.1", 24, "eth1", "192.168.0.2", 24]],
  ["b", "12B different streets", ["192.168.0.1", 24, "eth1", "192.168.5.2", 24]],
  ["c", "12C same address", ["192.168.0.1", 24, "eth1", "192.168.0.1", 24]],
  ["d", "12D wrong interface", ["192.168.0.1", 24, "eth0", "192.168.0.2", 24]],
  ["e", "12E /32 on h2", ["192.168.0.1", 24, "eth1", "192.168.0.2", 32]],
  ["f", ".255 on h2", ["192.168.0.1", 24, "eth1", "192.168.0.255", 24]],
]
const f = reactive({ h1ip: "192.168.0.1", h1len: 24, h1dev: "eth1", h2ip: "192.168.0.2", h2len: 24 })
function load(p) {
  ;[f.h1ip, f.h1len, f.h1dev, f.h2ip, f.h2len] = p
}

function lookup(host, dst) {
  if (dst === host.ip || dst === host.mg) return { kind: "local", dev: "lo", label: "local (its own address)" }
  if (inNet(dst, parse("127.0.0.0"), 8)) return { kind: "local", dev: "lo", label: "loopback" }
  const cands = [
    { kind: "conn", dev: host.dev, len: host.len, label: `${fmt(net(host.ip, host.len))}/${host.len} dev ${host.dev}`, n: host.ip },
    { kind: "mgmt", dev: "eth0", len: 24, label: "172.20.20.0/24 dev eth0 (management)", n: MGMT.net },
  ]
    .filter((c) => inNet(dst, c.n, c.len))
    .sort((a, b) => b.len - a.len)
  return cands[0] || { kind: "default", dev: "eth0", label: "default via 172.20.20.1 dev eth0" }
}

const sim = computed(() => {
  const h1ip = parse(f.h1ip), h2ip = parse(f.h2ip)
  const h1len = Number(f.h1len), h2len = Number(f.h2len), h1dev = f.h1dev
  const v1 = esc(String(f.h1ip).trim()), v2 = esc(String(f.h2ip).trim())
  const errors = []
  if (h1ip === null) errors.push("h1's address isn't a valid IPv4 address.")
  if (h2ip === null) errors.push("h2's address isn't a valid IPv4 address.")
  if (!(h1len >= 1 && h1len <= 32) || !(h2len >= 1 && h2len <= 32)) errors.push("Prefix lengths must be whole numbers from 1 to 32.")
  if (errors.length) return { error: errors.join(" ") }

  const warn = []
  for (const [n, ip, len] of [["h1", h1ip, h1len], ["h2", h2ip, h2len]]) {
    if (inNet(ip, MGMT.net, 24)) warn.push(`${n}'s address is inside the management street (172.20.20.x). Pick a different street, or you'll mix up the two networks.`)
    else if (inNet(ip, parse("127.0.0.0"), 8)) warn.push(`${n}'s address is in 127.x.x.x, which is reserved for a machine talking to itself.`)
    else if (!isPrivate(ip)) warn.push(`${n}'s address isn't in a private range (step 6). It would work in the lab, but it belongs to someone on the internet.`)
    if (len <= 30 && ip === net(ip, len)) warn.push(`${n}'s address is the street's own name (house .0 for a /24). Don't give it to a machine.`)
    if (len <= 30 && ip === bcast(ip, len)) warn.push(`${n}'s address is the street's "everyone" address (house .255 for a /24). Don't give it to a machine.`)
  }
  if (h1len !== h2len && inNet(h2ip, h1ip, Math.min(h1len, h2len)))
    warn.push("The two prefix lengths differ, so the machines disagree about how long the street is (case 12E).")

  const H1 = { ip: h1ip, len: h1len, dev: h1dev, mg: MGMT.h1 }
  const H2 = { ip: h2ip, len: h2len, dev: "eth1", mg: MGMT.h2 }
  const steps = []
  const step = (cls, html) => steps.push({ cls, html })
  let verdict, cls

  const r1 = lookup(H1, h2ip)
  step("", `h1 looks up <b>${v2}</b> in its routes and picks <code>${esc(r1.label)}</code>.`)
  const sameStreet = inNet(h2ip, h1ip, h1len)
  const h2bcast = h1len <= 30 && sameStreet && h2ip === bcast(h1ip, h1len)
  const h2netaddr = h1len <= 30 && sameStreet && h2ip === net(h1ip, h1len)
  if (r1.kind === "local") {
    step("warn", `That's h1's own address, so the ping is delivered inside h1 through <code>lo</code>. Nothing goes on the cable (${h1ip === h2ip ? "h2 has the same address as h1: case 12C" : "case 12A"}).`)
    verdict = "Ping reports success, but h1 only reached itself. The lab cable was never used."; cls = "warn"
  } else if (h2bcast) {
    step("bad", `To h1, <b>${v2}</b> is the "everyone on the street" address. ping refuses: <code>Do you want to ping broadcast? Then -b.</code>`)
    verdict = "Ping refuses to run. Use a house number from .1 to .254."; cls = "bad"
  } else if (h2netaddr) {
    step("bad", `To h1, <b>${v2}</b> is the street's own name, not a machine. No machine answers it.`)
    verdict = "Ping fails: 100% packet loss."; cls = "bad"
  } else if (r1.kind === "default" || r1.kind === "mgmt") {
    step("bad", `That route leads out <code>eth0</code>${r1.kind === "default" ? " to your computer (172.20.20.1)" : " onto the management network"}, not down the lab cable. h1 doesn't treat ${v2} as a neighbor on its street, so the ping heads for your computer (and from there your home network) and h2 never sees it (case 12B).`)
    verdict = "Ping fails: 100% packet loss. Check that both machines are on the same street."; cls = "bad"
  } else {
    const viaMgmt = r1.dev === "eth0"
    step(viaMgmt ? "warn" : "", viaMgmt
      ? `So h1 asks "who has ${v2}?" on <b>eth0</b>, the management network. h2 is on that network too (its eth0), and Linux answers for its own addresses on any interface, so h2 replies (case 12D).`
      : `h1 asks on the lab cable: "who has ${v2}?" h2 owns that address, so it answers with its MAC, and h1 sends the ping across the cable.`)
    const r2 = lookup(H2, h1ip)
    step("", `To reply, h2 looks up <b>${v1}</b> in <em>its</em> routes and picks <code>${esc(r2.label)}</code>.`)
    if (r2.kind === "conn") {
      step("ok", `That's out h2's <code>eth1</code>, the lab cable, so the reply gets back to h1.`)
      if (viaMgmt) { verdict = "Ping reports success, but the ping itself crossed the management network. Only the reply used the lab cable. Move h1's address to eth1."; cls = "warn" }
      else { verdict = "Ping works over the lab cable. ✓"; cls = "ok" }
    } else {
      step("bad", `That leads out h2's <code>eth0</code>${r2.kind === "default" ? " to the default route" : ""}, not back down the cable. h2 doesn't consider ${v1} a neighbor${h2len === 32 ? " (with /32, its street has only one house: itself)" : ""}, so the reply heads for your computer instead and never gets back to h1 (case 12E).`)
      verdict = "Ping fails: 100% packet loss. The ping arrives, but the reply goes the wrong way."; cls = "bad"
    }
  }
  return { warn, steps, verdict, cls }
})
</script>

<template>
  <div class="tool">
    <span class="title">Will h1's ping reach h2?</span>
    <div class="presets" role="group" aria-label="Load an example setup">
      <button v-for="[id, label, p] in PRESETS" :key="id" type="button" @click="load(p)">{{ label }}</button>
    </div>
    <div class="hosts">
      <div class="hostcfg">
        <strong>h1</strong>
        <div class="tool-row">
          <input id="sim-h1ip" v-model="f.h1ip" class="ip" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="h1 address" />
          <span>/</span>
          <input id="sim-h1len" v-model.number="f.h1len" class="pfx" type="number" min="1" max="32" aria-label="h1 prefix length" />
          <select id="sim-h1dev" v-model="f.h1dev" aria-label="h1 interface"><option value="eth1">eth1</option><option value="eth0">eth0</option></select>
        </div>
        <div class="cmd-line">h1 ~ ip addr add {{ String(f.h1ip).trim() }}/{{ f.h1len }} dev {{ f.h1dev }}</div>
      </div>
      <div class="hostcfg">
        <strong>h2</strong>
        <div class="tool-row">
          <input id="sim-h2ip" v-model="f.h2ip" class="ip" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="h2 address" />
          <span>/</span>
          <input id="sim-h2len" v-model.number="f.h2len" class="pfx" type="number" min="1" max="32" aria-label="h2 prefix length" />
          <span class="mono">eth1</span>
        </div>
        <div class="cmd-line">h2 ~ ip addr add {{ String(f.h2ip).trim() }}/{{ f.h2len }} dev eth1</div>
      </div>
    </div>
    <div class="cmd-line">h1 ~ ping -c 3 {{ String(f.h2ip).trim() }}</div>
    <p v-if="sim.error" class="err">{{ sim.error }}</p>
    <template v-else>
      <div class="warnings"><span v-for="w in sim.warn" :key="w">⚠ {{ w }}</span></div>
      <ol class="trace" aria-live="polite">
        <li v-for="(s, i) in sim.steps" :key="i"><span class="dot" :class="s.cls">{{ i + 1 }}</span><span v-html="s.html"></span></li>
      </ol>
      <div class="result" :class="sim.cls">{{ sim.verdict }}</div>
    </template>
  </div>
</template>
