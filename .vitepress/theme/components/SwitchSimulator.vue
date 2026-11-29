<script setup>
// Lab 01 guide, step 12: a four-port switch that learns, forwards, floods and forgets,
// following the same three rules as the Linux bridge in the lab.
import { ref, reactive, computed, watch } from "vue"

const BCAST = "ff:ff:ff:ff:ff:ff"
const STRANGER = "02:00:00:00:00:99"
const HOSTS = [
  { id: "h1", port: "eth1", ip: "10.1.0.1", mac: "02:00:00:00:00:01", x: 110, y: 60 },
  { id: "h2", port: "eth2", ip: "10.1.0.2", mac: "02:00:00:00:00:02", x: 450, y: 60 },
  { id: "h3", port: "eth3", ip: "10.1.0.3", mac: "02:00:00:00:00:03", x: 110, y: 300 },
  { id: "h4", port: "eth4", ip: "10.1.0.4", mac: "02:00:00:00:00:04", x: 450, y: 300 },
]
const PORT_XY = { eth1: [240, 150], eth2: [320, 150], eth3: [240, 210], eth4: [320, 210] }

const dupMac = ref(false)
const macOf = (h) => (h.id === "h4" && dupMac.value ? "02:00:00:00:00:02" : h.mac)

const from = ref("h1")
const to = ref("bcast")
const table = reactive({}) // mac -> { port, fresh }
// A host can't send to itself: if "from" catches up with "to", fall back to broadcast.
watch(from, (f) => { if (to.value === f) to.value = "bcast" })
const view = reactive({ inPort: null, outPorts: [], accept: [], ignore: [], sender: null })
const log = ref([])

const TO_OPTIONS = computed(() => [
  ...HOSTS.filter((h) => h.id !== from.value).map((h) => ({ value: h.id, label: `${h.id} (${macOf(h)})` })),
  { value: "bcast", label: `everyone (${BCAST})` },
  { value: "stranger", label: `a MAC nobody has (${STRANGER})` },
])

function send(fromId, toVal, note) {
  const src = HOSTS.find((h) => h.id === fromId)
  if (toVal === fromId) return
  const srcMac = macOf(src)
  const dstMac = toVal === "bcast" ? BCAST : toVal === "stranger" ? STRANGER : macOf(HOSTS.find((h) => h.id === toVal))
  const inPort = src.port

  // Rule 1: learn the source MAC on the port the frame came in on.
  for (const k of Object.keys(table)) table[k].fresh = false
  const prev = table[srcMac]?.port
  table[srcMac] = { port: inPort, fresh: true }
  let learned
  if (!prev) learned = `learned ${srcMac} is on ${inPort}`
  else if (prev !== inPort) learned = `moved ${srcMac} from ${prev} to ${inPort} (the table flipped)`
  else learned = `already knew ${srcMac} is on ${inPort}`

  // Rules 2 and 3: forward to a known port, or flood everywhere except the way it came in.
  let outPorts, how
  if (dstMac === BCAST) {
    outPorts = HOSTS.map((h) => h.port).filter((p) => p !== inPort)
    how = "broadcast, so flooded out every other port"
  } else if (table[dstMac]) {
    const p = table[dstMac].port
    outPorts = p === inPort ? [] : [p]
    how = p === inPort ? `destination is on ${p}, the port it came from, so dropped` : `destination known on ${p}, so forwarded there only`
  } else {
    outPorts = HOSTS.map((h) => h.port).filter((p) => p !== inPort)
    how = "destination unknown, so flooded out every other port"
  }

  const reached = HOSTS.filter((h) => outPorts.includes(h.port))
  const accept = reached.filter((h) => dstMac === BCAST || macOf(h) === dstMac).map((h) => h.id)
  const ignore = reached.filter((h) => !accept.includes(h.id)).map((h) => h.id)
  Object.assign(view, { inPort, outPorts, accept, ignore, sender: fromId })

  const toLabel = toVal === "bcast" ? "everyone" : toVal === "stranger" ? STRANGER : toVal
  const parts = [`<b>${note || `${fromId} → ${toLabel}`}</b>`, learned, how]
  if (accept.length) parts.push(`accepted by ${accept.join(", ")}`)
  if (ignore.length) parts.push(`ignored by ${ignore.join(", ")} (not their MAC)`)
  log.value.unshift(parts.join(" · "))
}

const SCRIPT = [
  ["h1", "bcast", "1. ARP question: h1 asks everyone who has 10.1.0.2"],
  ["h2", "h1", "2. ARP answer: h2 replies to h1 only"],
  ["h1", "h2", "3. Ping: h1 → h2"],
  ["h2", "h1", "4. Ping reply: h2 → h1"],
]
const step = ref(0)
function nextStep() {
  if (step.value === 0) reset()
  const [f, t, note] = SCRIPT[step.value]
  send(f, t, note)
  step.value = (step.value + 1) % SCRIPT.length
}
function reset() {
  for (const k of Object.keys(table)) delete table[k]
  Object.assign(view, { inPort: null, outPorts: [], accept: [], ignore: [], sender: null })
  log.value = []
  step.value = 0
}
function age() {
  for (const k of Object.keys(table)) delete table[k]
  log.value.unshift("<b>Time passes</b> · every entry ages out · the table is empty again")
}

const rows = computed(() => Object.entries(table).sort((a, b) => a[1].port.localeCompare(b[1].port)))
const hostClass = (h) =>
  view.sender === h.id ? "sender" : view.accept.includes(h.id) ? "accept" : view.ignore.includes(h.id) ? "ignore" : ""
const wireClass = (h) => (view.inPort === h.port ? "in" : view.outPorts.includes(h.port) ? "out" : "")
</script>

<template>
  <div class="tool">
    <span class="title">Switch simulator</span>
    <p class="hint">Same four hosts and the same three rules as the bridge in your lab. Teal cable: where the frame came in. Blue cables: where the switch sent it. Green host: it's for them. Amber host: it arrived, but it isn't for them.</p>
    <div class="tool-row">
      <button type="button" class="go" @click="nextStep">{{ step === 0 ? "Replay the first ping, one frame at a time" : `Next frame (${step + 1} of 4)` }}</button>
      <button type="button" class="plain" @click="age">Let the entries age out</button>
      <button type="button" class="plain" @click="reset">Reset</button>
    </div>
    <div class="tool-row">
      <label for="sim-from">Send a frame from</label>
      <select id="sim-from" v-model="from"><option v-for="h in HOSTS" :key="h.id" :value="h.id">{{ h.id }}</option></select>
      <label for="sim-to">to</label>
      <select id="sim-to" v-model="to"><option v-for="o in TO_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option></select>
      <button type="button" class="go" @click="send(from, to)">Send</button>
    </div>
    <label class="check"><input id="sim-dup" v-model="dupMac" type="checkbox" /> Give h4 the same MAC as h2 (case 11B)</label>
    <div class="sim-grid">
      <div class="sim-svg">
        <svg viewBox="0 0 580 360" role="img" aria-label="Four hosts cabled to a switch; colored cables show where the last frame came in and went out.">
          <line v-for="h in HOSTS" :key="'w' + h.id" class="wire" :class="wireClass(h)" :x1="h.x + 50" :y1="h.y + 25" :x2="PORT_XY[h.port][0]" :y2="PORT_XY[h.port][1]" />
          <rect x="200" y="130" width="160" height="100" rx="10" class="swbox" />
          <text x="280" y="186" text-anchor="middle" style="font-size: 20px; font-weight: 600; fill: currentColor">sw</text>
          <g v-for="h in HOSTS" :key="'p' + h.id">
            <text :x="PORT_XY[h.port][0]" :y="PORT_XY[h.port][1] + (h.y < 150 ? -6 : 14)" text-anchor="middle" style="font-size: 15px; fill: var(--g-muted); font-family: var(--vp-font-family-mono)">{{ h.port }}</text>
          </g>
          <g v-for="h in HOSTS" :key="'h' + h.id">
            <rect :x="h.x - 10" :y="h.y - 5" width="120" height="60" rx="8" class="host" :class="hostClass(h)" />
            <text :x="h.x + 50" :y="h.y + 20" text-anchor="middle" style="font-size: 19px; font-weight: 600; fill: currentColor">{{ h.id }}</text>
            <text :x="h.x + 50" :y="h.y + 42" text-anchor="middle" style="font-size: 14px; fill: var(--g-muted); font-family: var(--vp-font-family-mono)">{{ macOf(h).slice(-5) }}</text>
          </g>
        </svg>
      </div>
      <div>
        <div class="tbl">
          <table class="sim-table">
            <thead><tr><th>MAC address</th><th>Port</th></tr></thead>
            <tbody>
              <tr v-for="[mac, e] in rows" :key="mac" :class="{ fresh: e.fresh }"><td><code>{{ mac }}</code></td><td><code>{{ e.port }}</code></td></tr>
              <tr v-if="!rows.length"><td colspan="2" style="color: var(--g-muted)">Empty. The switch knows nobody yet.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <ol class="sim-log" aria-live="polite">
      <li v-for="(l, i) in log" :key="log.length - i" v-html="l"></li>
      <li v-if="!log.length" style="background: none; color: var(--g-muted)">Nothing sent yet. Press a button above.</li>
    </ol>
  </div>
</template>
