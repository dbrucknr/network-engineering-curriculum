---
title: Build a Switch
outline: [2, 3]
---

# Build a Switch

<p class="eyebrow">Lab 01 guide</p>

In Lab 00 you connected two computers with one cable. Now you have four computers, and every one of them wants to talk to every other one. This lab is about the device that makes that possible: the **switch**. You'll start with a box that has four cables plugged into it and does absolutely nothing useful, turn it into a working switch, and then watch it learn where every machine is, flood frames when it doesn't know, forget on purpose, and get confused by duplicate addresses.

**What you'll learn**

- why a switch exists: the problem it solves, and why cables alone don't
- how a switch learns where every machine is, and what it does when it doesn't know
- the difference between a switch's MAC table and a host's ARP table (they're easy to confuse)
- how to read an Ethernet frame byte by byte
- what "layer 2" and "layer 3" actually mean
- what duplicate addresses and a disconnected port look like from the inside

**You'll need:** Lab 00 finished (or at least read), and Docker and containerlab installed ([Set up your computer](../../SETUP.md)). Plan on 90 minutes if you run everything. There are checkpoints along the way where it's safe to stop.

## Before you start

### 0. From Lab 00, you already know {#recap}

<div class="recap">
<strong>Quick recap.</strong> If any of these feel shaky, the linked step in Lab 00's guide explains it.
<ul>
<li>An <strong>interface</strong> is where a machine plugs into a network, and a <strong>veth pair</strong> is a virtual cable between two interfaces (<a href="../00-orientation/guide#s3" target="_blank" rel="noopener">Lab 00, steps 3–4</a>).</li>
<li>Every interface has a <strong>MAC address</strong>. Data on a cable travels in <strong>frames</strong>, and every frame starts with "to" and "from" MAC addresses. <code>ff:ff:ff:ff:ff:ff</code> means "everyone" (<a href="../00-orientation/guide#s5" target="_blank" rel="noopener">step 5</a>).</li>
<li>An <strong>IP address</strong> like <code>10.1.0.1/24</code> is a house number on a street, and the routing table says which interface leads to which street (<a href="../00-orientation/guide#s6" target="_blank" rel="noopener">steps 6–8</a>).</li>
<li><strong>ARP</strong> turns an IP address into a MAC address: "who has 10.1.0.2?" goes to everyone, and the owner answers. Answers are kept in the <strong>neighbor table</strong> (<a href="../00-orientation/guide#s10" target="_blank" rel="noopener">step 10</a>).</li>
<li><code>tcpdump -nn -e -i eth1</code> shows every frame on an interface, MAC addresses included (<a href="../00-orientation/guide#s11" target="_blank" rel="noopener">step 11</a>).</li>
</ul>
</div>

The same conventions as Lab 00 apply: `$` means your own computer's terminal, `h1 ~` means a shell inside h1, and this lab adds `sw ~` for a shell inside the box called sw. Type only what comes after the prompt.

Every command and output in this guide sits in a small terminal window. Its title bar names the machine it runs on, and shows a little map of the lab with that machine lit up, so you can always tell where you are. The dashed box labelled **you** is your own computer, outside the lab.

## Part 1: The problem

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>See why joining every pair of machines with its own cable stops working as networks grow.</li>
<li>Meet the device that solves it, the switch, through an analogy, and learn where that analogy breaks.</li>
</ul>
</div>

### 1. From two hosts to four {#s1}

In Lab 00, h1 and h2 were joined by one cable, plugged into one interface on each. That worked because there were only two of them. Now add h3 and h4. How do you connect four machines so that any one can talk to any other?

The obvious answer is more cables: one between every pair of machines. Here's what that looks like.

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 300" role="img" aria-label="Left: four hosts with a cable between every pair, six cables in total. Right: four hosts each with one cable to a central switch, four cables in total.">
<text x="190" y="22" text-anchor="middle" class="lbl-b">Option A: a cable between every pair</text>
<line x1="90" y1="80" x2="290" y2="80" class="cable" stroke-width="3"/>
<line x1="90" y1="240" x2="290" y2="240" class="cable" stroke-width="3"/>
<line x1="90" y1="80" x2="90" y2="240" class="cable" stroke-width="3"/>
<line x1="290" y1="80" x2="290" y2="240" class="cable" stroke-width="3"/>
<line x1="90" y1="80" x2="290" y2="240" class="cable" stroke-width="3"/>
<line x1="290" y1="80" x2="90" y2="240" class="cable" stroke-width="3"/>
<circle cx="90" cy="80" r="26" class="box"/><text x="90" y="85" text-anchor="middle" class="lbl-b">h1</text>
<circle cx="290" cy="80" r="26" class="box"/><text x="290" y="85" text-anchor="middle" class="lbl-b">h2</text>
<circle cx="90" cy="240" r="26" class="box"/><text x="90" y="245" text-anchor="middle" class="lbl-b">h3</text>
<circle cx="290" cy="240" r="26" class="box"/><text x="290" y="245" text-anchor="middle" class="lbl-b">h4</text>
<text x="190" y="290" text-anchor="middle" class="lbl-sm">6 cables, and each host needs 3 interfaces</text>
<text x="570" y="22" text-anchor="middle" class="lbl-b">Option B: one cable each, to a box in the middle</text>
<line x1="470" y1="80" x2="570" y2="160" class="cable" stroke-width="3"/>
<line x1="670" y1="80" x2="570" y2="160" class="cable" stroke-width="3"/>
<line x1="470" y1="240" x2="570" y2="160" class="cable" stroke-width="3"/>
<line x1="670" y1="240" x2="570" y2="160" class="cable" stroke-width="3"/>
<circle cx="470" cy="80" r="26" class="box"/><text x="470" y="85" text-anchor="middle" class="lbl-b">h1</text>
<circle cx="670" cy="80" r="26" class="box"/><text x="670" y="85" text-anchor="middle" class="lbl-b">h2</text>
<circle cx="470" cy="240" r="26" class="box"/><text x="470" y="245" text-anchor="middle" class="lbl-b">h3</text>
<circle cx="670" cy="240" r="26" class="box"/><text x="670" y="245" text-anchor="middle" class="lbl-b">h4</text>
<rect x="530" y="138" width="80" height="44" rx="8" class="mgbar"/><text x="570" y="165" text-anchor="middle" class="lbl-b">switch</text>
<text x="570" y="290" text-anchor="middle" class="lbl-sm">4 cables, and each host needs just 1 interface</text>
</svg>
</div>
<figcaption>Option A works for four machines. It stops working long before you reach an office.</figcaption>
</figure>

Option A grows badly. With <em>n</em> machines you need a cable for every pair, which is n × (n − 1) ÷ 2 cables, and every machine needs n − 1 interfaces:

<div class="tbl">
<table>
<thead><tr><th>Machines</th><th>Cables (option A)</th><th>Interfaces per machine (option A)</th><th>Cables (option B)</th></tr></thead>
<tbody>
<tr><td>2</td><td>1</td><td>1</td><td>2</td></tr>
<tr><td>4</td><td>6</td><td>3</td><td>4</td></tr>
<tr><td>10</td><td>45</td><td>9</td><td>10</td></tr>
<tr><td>50</td><td>1,225</td><td>49</td><td>50</td></tr>
</tbody>
</table>
</div>

Fifty laptops, 1,225 cables, and every laptop with 49 network ports. Nobody is doing that.

Option B needs one cable per machine, however many machines there are. But it moves the hard part into the box in the middle. When a frame arrives on one of the box's ports, the box has to send it out of the *right other port*. A box that does that is a **switch**: a device with many ports that passes frames between the machines plugged into it.

<div class="aside col">
<strong>An analogy: the mailroom</strong>
<p>Picture an office where every desk has one pneumatic tube, and every tube runs to a mailroom. You put a letter in your tube with a name on the envelope. The mail clerk reads the name and sends the letter down that person's tube. Nobody needs a tube to every other desk. They just need one to the mailroom, and a clerk who knows which tube goes where.</p>
<p>The clerk is the switch. The tubes are cables. The names on the envelopes are MAC addresses.</p>
</div>

<div class="aside limit col">
<strong>Where this comparison breaks</strong>
<p>A real mail clerk is given a list of who sits where. A switch starts with no list at all and has to work it out by watching traffic, which is most of what this lab is about. And when a real clerk doesn't know where someone sits, they ask around. A switch makes a copy of the letter and sends it down <em>every</em> tube instead. (Yes, really. Step 8.)</p>
</div>

<div class="takeaways">
<strong>Takeaways from part 1</strong>
<ul>
<li>Cabling every pair of machines needs n × (n − 1) ÷ 2 cables, and every machine needs n − 1 interfaces. That stops being practical almost immediately.</li>
<li>A switch gives every machine one cable, and passes each frame out of the port where its destination is.</li>
<li>A switch isn't told where machines are. It has to work that out for itself.</li>
</ul>
</div>

## Part 2: Start the lab

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Read the lab's topology file, including two new things it does: setting MAC addresses and switching IPv6 off.</li>
<li>Start the lab and set up one window per machine you'll type into.</li>
</ul>
</div>

### 2. Meet the lab {#s2}

As in Lab 00, the lab is described by `topology.clab.yml`. Read it before you build it.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>cd labs/01-ethernet-arp</div>
<dl class="parts">
<dt>labs/01-ethernet-arp</dt><dd>The Lab 01 folder, from the top of the repo. (If you're still in Lab 00's folder, use <code>cd ../01-ethernet-arp</code>.)</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>cat topology.clab.yml</div>
<p class="why"><b>Why:</b> to see what you're about to build. <code>cat</code> prints a file (<a href="../00-orientation/guide#s1" target="_blank" rel="noopener">Lab 00, step 1</a>).</p>
</div>
</div>

<div class="anno">
<div class="cmd">output of <b>cat topology.clab.yml</b> (comments removed, and h2–h4 shortened, since they repeat h1's pattern)</div>
<pre>name: lab01
<span></span>
topology:
  <span class="m ac">defaults:</span><span class="n">1</span>
    kind: linux
    image: nicolaka/netshoot:v0.17
<span></span>
  nodes:
    <span class="m ac">sw:</span><span class="n">2</span>
      <span class="m ac">exec:</span><span class="n">3</span>
        - <span class="m ac">sysctl -w net.ipv6.conf.default.disable_ipv6=1</span><span class="n">4</span>
        - sysctl -w net.ipv6.conf.eth1.disable_ipv6=1
        - sysctl -w net.ipv6.conf.eth2.disable_ipv6=1
        - sysctl -w net.ipv6.conf.eth3.disable_ipv6=1
        - sysctl -w net.ipv6.conf.eth4.disable_ipv6=1
<span></span>
    h1:
      exec:
        - sysctl -w net.ipv6.conf.eth1.disable_ipv6=1
        - <span class="m l2">ip link set eth1 address 02:00:00:00:00:01</span><span class="n">5</span>
        - <span class="m l3">ip addr add 10.1.0.1/24 dev eth1</span><span class="n">6</span>
    h2: <span class="dim">(same, with 02:00:00:00:00:02 and 10.1.0.2/24)</span>
    h3: <span class="dim">(same, with 02:00:00:00:00:03 and 10.1.0.3/24)</span>
    h4: <span class="dim">(same, with 02:00:00:00:00:04 and 10.1.0.4/24)</span>
<span></span>
  links:
    - endpoints: ["h1:eth1", <span class="m ac">"sw:eth1"</span>]<span class="n">7</span>
    - endpoints: ["h2:eth1", "sw:eth2"]
    - endpoints: ["h3:eth1", "sw:eth3"]
    - endpoints: ["h4:eth1", "sw:eth4"]</pre>
<ol class="callouts">
<li><span>1</span><span><strong>Defaults</strong> apply to every node, so the file doesn't have to repeat <code>kind</code> and <code>image</code> five times. All five nodes are plain Linux machines.</span></li>
<li><span>2</span><span><strong>sw</strong>, short for "switch." It's a Linux machine like the others. Turning it into a switch is your job.</span></li>
<li><span>3</span><span><strong><code>exec</code></strong> lists commands containerlab runs inside the node right after it starts. It's how a lab can come pre-configured.</span></li>
<li><span>4</span><span><strong>Switch IPv6 off.</strong> <code>sysctl -w</code> changes a setting in the Linux kernel, and this one turns IPv6 off on an interface. IPv6 is a newer kind of IP address, and Linux uses it to chatter quietly in the background, which would clutter every capture in this lab. Module 2 covers it properly. The <code>default</code> line covers interfaces created later, like the one you'll build in step 5.</span></li>
<li><span>5</span><span><strong>Give eth1 a readable MAC address.</strong> <code>ip link set eth1 address …</code> changes an interface's MAC. Real network cards get theirs from the factory. Here every host gets one that's easy to read in captures: h1 ends in <code>01</code>, h2 in <code>02</code>, and so on. The leading <code>02</code> marks a MAC as "locally administered," meaning someone made it up rather than a manufacturer.</span></li>
<li><span>6</span><span><strong>An IP address</strong>, exactly as you added by hand in <a href="../00-orientation/guide#s7" target="_blank" rel="noopener">Lab 00 step 7</a>. You've done this already, so this time it's done for you. All four hosts are on the same street, <code>10.1.0.0/24</code>.</span></li>
<li><span>7</span><span><strong>Four cables.</strong> Every host's <code>eth1</code> goes to a different port on sw: h1 to <code>eth1</code>, h2 to <code>eth2</code>, and so on. Nothing connects the hosts to each other directly. That's option B from step 1.</span></li>
</ol>
</div>

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 330" role="img" aria-label="The lab: sw in the middle with four ports, eth1 to eth4, each cabled to one host's eth1.">
<line x1="220" y1="65" x2="320" y2="138" class="cable" stroke-width="4"/>
<line x1="540" y1="65" x2="440" y2="138" class="cable" stroke-width="4"/>
<line x1="220" y1="265" x2="320" y2="192" class="cable" stroke-width="4"/>
<line x1="540" y1="265" x2="440" y2="192" class="cable" stroke-width="4"/>
<rect x="40" y="30" width="180" height="70" rx="10" class="box"/><text x="58" y="55" class="lbl-b">h1</text><text x="58" y="73" class="lbl-sm mono">10.1.0.1/24</text><text x="58" y="89" class="lbl-sm mono t-l2">02:00:00:00:00:01</text>
<rect x="540" y="30" width="180" height="70" rx="10" class="box"/><text x="702" y="55" text-anchor="end" class="lbl-b">h2</text><text x="702" y="73" text-anchor="end" class="lbl-sm mono">10.1.0.2/24</text><text x="702" y="89" text-anchor="end" class="lbl-sm mono t-l2">02:00:00:00:00:02</text>
<rect x="40" y="230" width="180" height="70" rx="10" class="box"/><text x="58" y="255" class="lbl-b">h3</text><text x="58" y="273" class="lbl-sm mono">10.1.0.3/24</text><text x="58" y="289" class="lbl-sm mono t-l2">02:00:00:00:00:03</text>
<rect x="540" y="230" width="180" height="70" rx="10" class="box"/><text x="702" y="255" text-anchor="end" class="lbl-b">h4</text><text x="702" y="273" text-anchor="end" class="lbl-sm mono">10.1.0.4/24</text><text x="702" y="289" text-anchor="end" class="lbl-sm mono t-l2">02:00:00:00:00:04</text>
<rect x="300" y="130" width="160" height="70" rx="10" class="mgbar"/><text x="380" y="170" text-anchor="middle" class="lbl-b">sw</text>
<text x="322" y="128" class="lbl-sm mono">eth1</text><text x="438" y="128" text-anchor="end" class="lbl-sm mono">eth2</text><text x="322" y="214" class="lbl-sm mono">eth3</text><text x="438" y="214" text-anchor="end" class="lbl-sm mono">eth4</text>
<text x="380" y="322" text-anchor="middle" class="lbl-sm">every host's cable is plugged into its own eth1 · each node also has eth0 on the management network, as in Lab 00</text>
</svg>
</div>
<figcaption>Lab 01. All four hosts are on the street 10.1.0.0/24. The only thing between them is sw.</figcaption>
</figure>

### 3. Start it and open your windows {#s3}

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>containerlab deploy</div>
<p class="why">Same as Lab 00. It takes a second or two.</p>
</div>
</div>

<div class="anno">
<div class="cmd">output of <b>containerlab deploy</b> (the table, trimmed)</div>
<pre>│ clab-lab01-h1 │ linux │ running │ 172.20.20.2 │
│ clab-lab01-h2 │ linux │ running │ 172.20.20.3 │
│ clab-lab01-h3 │ linux │ running │ 172.20.20.4 │
│ clab-lab01-h4 │ linux │ running │ 172.20.20.5 │
│ clab-lab01-sw │ linux │ running │ 172.20.20.6 │</pre>
</div>

This lab watches traffic from several places at once, so it needs more windows than Lab 00. Open **five** terminal windows and set them up like this:

<div class="tbl">
<table>
<thead><tr><th>Window</th><th>Command to run in it</th><th>Prompt afterward</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>docker exec -it clab-lab01-sw zsh</code></td><td><code>sw ~</code></td></tr>
<tr><td>2</td><td><code>docker exec -it clab-lab01-h1 zsh</code></td><td><code>h1 ~</code></td></tr>
<tr><td>3</td><td><code>docker exec -it clab-lab01-h2 zsh</code></td><td><code>h2 ~</code></td></tr>
<tr><td>4</td><td><code>docker exec -it clab-lab01-h3 zsh</code></td><td><code>h3 ~</code></td></tr>
<tr><td>5</td><td>nothing: leave it on your computer</td><td><code>$</code></td></tr>
</tbody>
</table>
</div>

h4 doesn't need a window of its own, because this guide never has you type commands inside h4. The few times you need something from h4, you'll run a single command from window 5 with `docker exec clab-lab01-h4 …` (<a href="../00-orientation/guide#s2" target="_blank" rel="noopener">Lab 00 step 2</a> showed this form, without `-it`).

Check that the topology file's `exec` lines did their job:

<div class="anno">
<div class="cmd">in your h1 window</div>
<pre><span class="pr">h1 ~ </span>ip -br link show eth1
eth1@if133       UP             <span class="m l2">02:00:00:00:00:01</span><span class="n">1</span> &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt;
<span></span>
<span class="pr">h1 ~ </span>ip -br addr show eth1
eth1@if133       UP             <span class="m l3">10.1.0.1/24</span><span class="n">2</span></pre>
<ol class="callouts">
<li><span>1</span><span>The made-up MAC address from the topology file.</span></li>
<li><span>2</span><span>The IP address, and nothing else. In <a href="../00-orientation/guide#s7" target="_blank" rel="noopener">Lab 00 step 7</a> there was also a long <code>fe80::…</code> address here. That was IPv6, and it's switched off now.</span></li>
</ol>
</div>

<div class="takeaways">
<strong>Takeaways from part 2</strong>
<ul>
<li><code>exec</code> lines in a topology file run commands inside a node as soon as it starts.</li>
<li>All four hosts share the street 10.1.0.0/24 and have easy-to-read MACs ending in their host number. Nothing connects them except sw.</li>
<li>Each window has its own prompt (<code>sw ~</code>, <code>h1 ~</code>, <code>$</code>), and a command goes in the window whose prompt matches.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>The lab is running and nothing has been changed yet. To stop: <code>containerlab destroy --cleanup</code>. To pick up again later, deploy and reopen your five windows:</p>
<div class="cmd-line"><span class="pr">$ </span>containerlab deploy</div>
</div>

## Part 3: A box is not a switch

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Prove that a box with cables plugged into it doesn't pass frames along by itself.</li>
<li>Turn that box into a working switch with a Linux bridge.</li>
</ul>
</div>

### 4. Four cables, no switch {#s4}

Everything is cabled up. Every host has an address on the same street. So h1 should be able to ping h2, right?

<details class="predict"><summary>Will h1's ping to h2 work?</summary>
<p><strong>No.</strong> sw is a perfectly ordinary Linux machine that happens to have four cables plugged into it. Nothing in it copies frames from one port to another. Let's prove it.</p>
</details>

You'll watch two of sw's ports while h1 tries. tcpdump can only listen on one interface at a time, so you need two captures: one in your sw window, and one started from your computer window.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<span class="where">Window 1 (sw): start first, leave running</span>
<div class="cmd-line"><span class="pr">sw ~ </span>tcpdump -nn -e -i eth1</div>
<p class="why">Listens on sw's <code>eth1</code>, the port h1 is plugged into. The flags are the same as <a href="../00-orientation/guide#s11" target="_blank" rel="noopener">Lab 00 step 11</a>.</p>
</div>
<div class="cmd-item">
<span class="where">Window 5 (your computer): start second, leave running</span>
<div class="cmd-line"><span class="pr">$ </span>docker exec -it clab-lab01-sw tcpdump -nn -e -i eth2</div>
<p class="why">A second capture on sw, on <code>eth2</code>, the port h2 is plugged into. <code>-it</code> matters here: without it, tcpdump holds its output back (<a href="../00-orientation/guide#s11" target="_blank" rel="noopener">Lab 00 step 11</a>, "Only seeing the first line?").</p>
</div>
<div class="cmd-item">
<span class="where">Window 2 (h1)</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ping -c 3 -W 1 10.1.0.2</div>
<p class="why">Three pings to h2, giving up on each reply after one second.</p>
</div>
</div>

<div class="anno">
<div class="cmd">what each window shows</div>
<pre><span class="pr">h1 ~ </span>ping -c 3 -W 1 10.1.0.2
3 packets transmitted, <span class="m bad">0 received, 100% packet loss</span><span class="n">1</span>
<span></span>
<span class="dim">── window 1: sw, eth1 (h1's side) ──</span>
02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: <span class="m l2">Request who-has 10.1.0.2 tell 10.1.0.1</span><span class="n">2</span>
02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 10.1.0.2 tell 10.1.0.1
02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 10.1.0.2 tell 10.1.0.1
<span></span>
<span class="dim">── window 5: sw, eth2 (h2's side) ──</span>
listening on eth2, link-type EN10MB (Ethernet), snapshot length 262144 bytes
<span class="m bad">(nothing at all)</span><span class="n">3</span></pre>
<ol class="callouts">
<li><span>1</span><span>The ping fails, as predicted.</span></li>
<li><span>2</span><span>h1's ARP question ("who has 10.1.0.2?") arrives at sw's <code>eth1</code>. Three times, because h1 keeps asking.</span></li>
<li><span>3</span><span>Nothing comes out of <code>eth2</code>. The question arrives at sw and stops there.</span></li>
</ol>
</div>

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 210" role="img" aria-label="h1's ARP question goes into sw's eth1 and stops; sw's other ports send nothing.">
<defs><marker id="l1aT" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l2"/></marker></defs>
<rect x="20" y="70" width="120" height="60" rx="10" class="box"/><text x="80" y="105" text-anchor="middle" class="lbl-b">h1</text>
<rect x="250" y="40" width="260" height="130" rx="10" class="mgbar"/><text x="380" y="62" text-anchor="middle" class="lbl-b">sw (plain Linux)</text>
<rect x="250" y="88" width="44" height="24" rx="4" class="port"/><text x="272" y="104" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="466" y="54" width="44" height="22" rx="4" class="port"/><text x="488" y="69" text-anchor="middle" class="lbl-sm mono">eth2</text>
<rect x="466" y="94" width="44" height="22" rx="4" class="port"/><text x="488" y="109" text-anchor="middle" class="lbl-sm mono">eth3</text>
<rect x="466" y="134" width="44" height="22" rx="4" class="port"/><text x="488" y="149" text-anchor="middle" class="lbl-sm mono">eth4</text>
<line x1="140" y1="100" x2="246" y2="100" class="s-l2" stroke-width="2.5" marker-end="url(#l1aT)"/>
<text x="195" y="90" text-anchor="middle" class="lbl-sm t-l2">ARP question</text>
<text x="370" y="104" text-anchor="middle" class="lbl-b t-bad">✕</text>
<text x="380" y="130" text-anchor="middle" class="lbl-sm">"Not for me." End of the line.</text>
<line x1="510" y1="65" x2="600" y2="65" class="cable-thin"/><line x1="510" y1="105" x2="600" y2="105" class="cable-thin"/><line x1="510" y1="145" x2="600" y2="145" class="cable-thin"/>
<text x="610" y="69" class="lbl-sm">h2 (silence)</text><text x="610" y="109" class="lbl-sm">h3 (silence)</text><text x="610" y="149" class="lbl-sm">h4 (silence)</text>
</svg>
</div>
<figcaption>A frame that arrives on one of sw's ports is handed to sw's own networking. sw isn't 10.1.0.2, so it ignores the question. Nothing ever copies it to the other ports.</figcaption>
</figure>

Four cables plugged into a box don't make a switch. They make a box with four cables in it.

Look at h1's neighbor table too, because it has a new state for you:

<div class="anno">
<div class="cmd">in your h1 window</div>
<pre><span class="pr">h1 ~ </span>ip neigh show dev eth1
10.1.0.2 <span class="m bad">FAILED</span><span class="n">1</span></pre>
<ol class="callouts">
<li><span>1</span><span><code>FAILED</code>: h1 asked several times, got no answer, and has given up for now. While it's still asking, the entry says <code>INCOMPLETE</code> instead ("I've asked, and I'm waiting for an answer"). <code>FAILED</code> is what <code>INCOMPLETE</code> becomes once h1 stops asking. If you run <code>ip neigh show dev eth1</code> while a ping is still going, you can catch it at <code>INCOMPLETE</code>.</span></li>
</ol>
</div>

<div class="aside myth col">
<strong>Myth: "If the interfaces say UP, traffic flows"</strong>
<p>Every interface in this lab says <code>UP</code>, and nothing works. <code>UP</code> only means the interface is switched on and its cable is connected. Whether anything <em>at the other end</em> passes your frames along is a completely separate question.</p>
</div>

Stop both captures with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

### 5. Build the switch {#s5}

Linux has a switch built in. It's called a **bridge**: a piece of software inside the Linux kernel that behaves exactly like a switch. You create one, attach ports to it, and from then on, frames arriving on any attached port get passed between them instead of stopping.

<div class="aside col">
<strong>Bridge or switch?</strong>
<p>Same idea, two names. Early devices that joined two network segments were called bridges. When they grew many ports, the industry started calling them switches. Linux kept the old name.</p>
</div>

All of these run in your **sw** window, in order.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>ip link add br0 type bridge</div>
<dl class="parts">
<dt>ip link add</dt><dd>"Create a new interface." So far you've only looked at interfaces. This makes one.</dd>
<dt>br0</dt><dd>The new interface's name. You choose it, and <code>br0</code> ("bridge 0") is the usual convention.</dd>
<dt>type bridge</dt><dd>What kind of interface to create: a software switch.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set br0 up</div>
<dl class="parts">
<dt>ip link set br0 up</dt><dd>Switch it on. New interfaces start out switched off.</dd>
</dl>
</div>
<div class="cmd-item">
<span class="where">Four separate commands. Type each one and press Enter.</span>
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set eth1 master br0</div>
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set eth2 master br0</div>
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set eth3 master br0</div>
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set eth4 master br0</div>
<dl class="parts">
<dt>ip link set eth1</dt><dd>Change a setting on <code>eth1</code>.</dd>
<dt>master br0</dt><dd>Attach it to the bridge. From now on, frames that arrive on <code>eth1</code> are handed to <code>br0</code> instead of to sw's own networking. The port has become a switch port. (Linux calls the bridge the port's "master," which is just its word for "the thing this port now belongs to.")</dd>
</dl>
<p class="why"><b>Why four times:</b> one command per port. A port you forget to attach stays an ordinary interface, and whatever is plugged into it is cut off (step 11C).</p>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>bridge link show</div>
<dl class="parts">
<dt>bridge</dt><dd>A companion tool to <code>ip</code>, just for bridges.</dd>
<dt>link show</dt><dd>List every port attached to a bridge.</dd>
</dl>
</div>
</div>

<div class="anno">
<div class="cmd">in your sw window: <b>bridge link show</b></div>
<pre>133: <span class="m ac">eth1</span>@if134: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 9500 <span class="m ac">master br0</span><span class="n">1</span> <span class="m ok">state forwarding</span><span class="n">2</span> <span class="dim">priority 32 cost 2</span><span class="n">3</span>
140: eth2@if141: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 9500 master br0 state forwarding <span class="dim">priority 32 cost 2</span>
136: eth3@if137: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 9500 master br0 state forwarding <span class="dim">priority 32 cost 2</span>
138: eth4@if139: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 9500 master br0 state forwarding <span class="dim">priority 32 cost 2</span></pre>
<ol class="callouts">
<li><span>1</span><span>All four ports are attached to <code>br0</code>. If one is missing from this list, it isn't part of the switch.</span></li>
<li><span>2</span><span><code>forwarding</code>: the port passes frames. (Ports can be in other states, which matters once switches are connected to each other. That's Module 5.)</span></li>
<li class="ignore"><span>3</span><span><span class="tag-ignore">ignore for now</span><code>priority</code> and <code>cost</code> also belong to Module 5. <code>mtu</code> is explained in step 9.</span></li>
</ol>
</div>

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 200" role="img" aria-label="Inside sw: before, four ports with nothing between them; after, a bridge br0 joining all four ports.">
<text x="190" y="22" text-anchor="middle" class="lbl-b">Before: four separate ports</text>
<rect x="60" y="40" width="260" height="130" rx="10" class="mgbar"/>
<rect x="60" y="56" width="44" height="22" rx="4" class="port"/><text x="82" y="71" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="276" y="56" width="44" height="22" rx="4" class="port"/><text x="298" y="71" text-anchor="middle" class="lbl-sm mono">eth2</text>
<rect x="60" y="132" width="44" height="22" rx="4" class="port"/><text x="82" y="147" text-anchor="middle" class="lbl-sm mono">eth3</text>
<rect x="276" y="132" width="44" height="22" rx="4" class="port"/><text x="298" y="147" text-anchor="middle" class="lbl-sm mono">eth4</text>
<text x="190" y="110" text-anchor="middle" class="lbl-sm">nothing connects them</text>
<text x="570" y="22" text-anchor="middle" class="lbl-b">After: br0 joins them</text>
<rect x="440" y="40" width="260" height="130" rx="10" class="mgbar"/>
<rect x="440" y="56" width="44" height="22" rx="4" class="port"/><text x="462" y="71" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="656" y="56" width="44" height="22" rx="4" class="port"/><text x="678" y="71" text-anchor="middle" class="lbl-sm mono">eth2</text>
<rect x="440" y="132" width="44" height="22" rx="4" class="port"/><text x="462" y="147" text-anchor="middle" class="lbl-sm mono">eth3</text>
<rect x="656" y="132" width="44" height="22" rx="4" class="port"/><text x="678" y="147" text-anchor="middle" class="lbl-sm mono">eth4</text>
<line x1="484" y1="67" x2="535" y2="92" class="cable" stroke-width="3"/><line x1="656" y1="67" x2="605" y2="92" class="cable" stroke-width="3"/><line x1="484" y1="143" x2="535" y2="118" class="cable" stroke-width="3"/><line x1="656" y1="143" x2="605" y2="118" class="cable" stroke-width="3"/>
<rect x="530" y="86" width="80" height="38" rx="8" class="note"/><text x="570" y="110" text-anchor="middle" class="lbl-b t-accent">br0</text>
</svg>
</div>
<figcaption>Attaching a port with <code>master br0</code> hands its frames to the bridge, which decides which other port they go out of.</figcaption>
</figure>

Now try the ping again, from your h1 window:

<div class="anno">
<div class="cmd">in your h1 window</div>
<pre><span class="pr">h1 ~ </span>ping -c 1 10.1.0.2
64 bytes from 10.1.0.2: <span class="dim">icmp_seq=1 ttl=64</span> time=0.115 ms
1 packets transmitted, <span class="m ok">1 received, 0% packet loss</span></pre>
</div>

Six commands, and a box with cables in it became a switch.

<div class="aside myth col">
<strong>Myth: "A switch needs an IP address to switch"</strong>
<p>Check: <code>ip -br addr show br0</code> on sw prints <code>br0 UP</code> and no address at all. sw has no IP address on any of its four lab ports either, and it just switched your ping perfectly well. A switch works entirely with MAC addresses. (Real switches often <em>do</em> have an IP address, but it's for managing the switch, like your lab nodes' management addresses. It has nothing to do with passing frames along.)</p>
</div>

<div class="takeaways">
<strong>Takeaways from part 3</strong>
<ul>
<li>An ordinary machine keeps the frames that arrive on its interfaces. It never copies them out of another port.</li>
<li><code>UP</code> means connected, not "passing traffic."</li>
<li>A bridge is a software switch: create it, switch it on, and attach ports with <code>master br0</code>.</li>
<li>A switch needs no IP address to switch frames.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>You have a working switch. It lives only in sw's memory, though: if you destroy the lab, the bridge is gone. To pick up later, deploy, reopen your windows, and rebuild the switch with these three commands in your sw window, one at a time:</p>
<div class="cmd-line"><span class="pr">sw ~ </span>ip link add br0 type bridge</div>
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set br0 up</div>
<div class="cmd-line"><span class="pr">sw ~ </span>for i in 1 2 3 4; do ip link set eth$i master br0; done</div>
<p>The third one is a shortcut: it runs <code>ip link set ethN master br0</code> for N = 1, 2, 3 and 4, so you don't have to type four commands.</p>
</div>

## Part 4: How a switch learns

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Watch the switch learn where each machine is, and see what it does when it doesn't know.</li>
<li>Watch learned entries expire, and find out why switches forget on purpose.</li>
</ul>
</div>

### 6. The switch's MAC table {#s6}

Here's the question this whole part answers: when h1's frame arrives on `eth1`, how does sw know that h2 is on `eth2`? Nobody told it.

It keeps a **MAC table**: a list of which MAC address lives behind which port. Linux calls it the **forwarding database**, or **FDB**. Both names mean the same thing. And the switch fills it in by itself, by watching.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>bridge fdb show br br0 dynamic</div>
<dl class="parts">
<dt>fdb show</dt><dd>Show the forwarding database: the MAC table.</dd>
<dt>br br0</dt><dd>Only for the bridge <code>br0</code>.</dd>
<dt>dynamic</dt><dd>Only entries the switch learned from traffic. Without it, you'd also see 16 permanent entries the bridge creates for its own housekeeping, which bury the interesting part.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>bridge fdb flush dev br0 dynamic</div>
<dl class="parts">
<dt>fdb flush … dynamic</dt><dd>Forget every learned entry. Your ping in step 5 already taught the switch about h1 and h2, and you want to watch it learn from scratch.</dd>
</dl>
<p class="why">Run <code>bridge fdb show br br0 dynamic</code> again afterward. It prints nothing. The switch knows nobody.</p>
</div>
</div>

#### Why h1 has to forget too

Your ping in step 5 left **two** memories behind, on two different machines. Clearing the switch's table was only half of it:

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 250" role="img" aria-label="Two tables to clear: h1's neighbor table, which maps 10.1.0.2 to h2's MAC, cleared with ip neigh flush; and sw's MAC table, which maps MACs to ports, cleared with bridge fdb flush.">
<text x="190" y="22" text-anchor="middle" class="lbl-b">On h1: the neighbor table (IP → MAC)</text>
<rect x="40" y="38" width="300" height="70" rx="8" class="note"/>
<text x="60" y="64" class="lbl mono">10.1.0.2  →  02:00:00:00:00:02</text>
<line x1="56" y1="60" x2="290" y2="60" class="s-bad"/>
<text x="60" y="94" class="lbl-sm">learned from h2's ARP answer in step 5</text>
<text x="190" y="136" text-anchor="middle" class="lbl-sm mono t-accent">h1 ~ ip neigh flush dev eth1</text>
<text x="190" y="166" text-anchor="middle" class="lbl">so h1 must <tspan font-weight="600">ask with ARP again</tspan></text>
<text x="190" y="186" text-anchor="middle" class="lbl-sm">(otherwise it skips straight to the ping)</text>
<text x="570" y="22" text-anchor="middle" class="lbl-b">On sw: the MAC table (MAC → port)</text>
<rect x="420" y="38" width="300" height="70" rx="8" class="note"/>
<text x="440" y="62" class="lbl mono">02:00:00:00:00:01  →  eth1</text>
<text x="440" y="86" class="lbl mono">02:00:00:00:00:02  →  eth2</text>
<line x1="436" y1="58" x2="636" y2="58" class="s-bad"/><line x1="436" y1="82" x2="636" y2="82" class="s-bad"/>
<text x="570" y="136" text-anchor="middle" class="lbl-sm mono t-accent">sw ~ bridge fdb flush dev br0 dynamic</text>
<text x="570" y="166" text-anchor="middle" class="lbl">so sw must <tspan font-weight="600">learn the ports again</tspan></text>
<text x="570" y="186" text-anchor="middle" class="lbl-sm">(otherwise it forwards without flooding)</text>
<text x="380" y="236" text-anchor="middle" class="lbl-sm">two different tables, on two different machines: the end of this step compares them side by side</text>
</svg>
</div>
<figcaption>To watch a first ping from scratch, both memories have to go. You already cleared sw's. h1's gets cleared in the same command as the ping, below.</figcaption>
</figure>

h1's table is its **neighbor table**, the one ARP fills in (<a href="../00-orientation/guide#s10" target="_blank" rel="noopener">Lab 00 step 10</a>). While h1 still remembers h2's MAC, it has no reason to ask "who has 10.1.0.2?", so it would skip the ARP question and send the ping straight away. You'd miss the most interesting frame. `ip neigh flush dev eth1` makes h1 forget, so the first frame is the ARP question again.

#### Watch one ping from two places

h1 will ping h2 once. You'll watch from **h2**, the machine being pinged, and from **h3**, a **bystander**: a machine that isn't part of the conversation at all.

As in <a href="../00-orientation/guide#s11" target="_blank" rel="noopener">Lab 00 step 11</a>, a first ping is four frames, in this order:

<ol class="bul">
<li><strong>ARP question</strong>, from h1 to everyone: "who has 10.1.0.2?"</li>
<li><strong>ARP answer</strong>, from h2 to h1: "10.1.0.2 is at <code>02:00:00:00:00:02</code>"</li>
<li><strong>Ping</strong>, from h1 to h2</li>
<li><strong>Reply</strong>, from h2 to h1</li>
</ol>

<details class="predict"><summary>Which of those four frames will arrive at h3, the bystander?</summary>
<p><strong>Only the ARP question.</strong> It goes to everyone (<code>ff:ff:ff:ff:ff:ff</code>), so the switch sends it out of every port. By the time the other three frames come along, the switch has learned where h1 and h2 are, and sends those frames only where they need to go.</p>
</details>

<div class="cmds">
<div class="title">Commands in this step (continued)</div>
<div class="cmd-item">
<span class="where">Window 3 (h2): start, leave running</span>
<div class="cmd-line"><span class="pr">h2 ~ </span>tcpdump -nn -e -i eth1</div>
</div>
<div class="cmd-item">
<span class="where">Window 4 (h3): start, leave running</span>
<div class="cmd-line"><span class="pr">h3 ~ </span>tcpdump -nn -e -i eth1</div>
</div>
<div class="cmd-item">
<span class="where">Window 2 (h1)</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh flush dev eth1; ping -c 1 10.1.0.2</div>
</div>
<div class="cmd-item">
<span class="where">Window 1 (sw), afterward</span>
<div class="cmd-line"><span class="pr">sw ~ </span>bridge fdb show br br0 dynamic</div>
</div>
</div>

<div class="anno">
<div class="cmd">what each window shows (start-up lines and the ends of the ping lines trimmed)</div>
<pre><span class="dim">── h2: the target ──</span>
<span class="m l2">02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff</span>, ethertype ARP (0x0806), length 42: Request who-has 10.1.0.2 tell 10.1.0.1<span class="n">1</span>
02:00:00:00:00:02 &gt; 02:00:00:00:00:01, ethertype ARP (0x0806), length 42: Reply 10.1.0.2 is-at 02:00:00:00:00:02
02:00:00:00:00:01 &gt; 02:00:00:00:00:02, ethertype IPv4 (0x0800), length 98: 10.1.0.1 &gt; 10.1.0.2: ICMP echo request
02:00:00:00:00:02 &gt; 02:00:00:00:00:01, ethertype IPv4 (0x0800), length 98: 10.1.0.2 &gt; 10.1.0.1: ICMP echo reply
<span></span>
<span class="dim">── h3: a bystander ──</span>
<span class="m l2">02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff</span>, ethertype ARP (0x0806), length 42: Request who-has 10.1.0.2 tell 10.1.0.1<span class="n">2</span>
<span></span>
<span class="dim">── sw: the MAC table afterward ──</span>
<span class="m l2">02:00:00:00:00:01</span> dev <span class="m ac">eth1</span> master br0<span class="n">3</span>
02:00:00:00:00:02 dev eth2 master br0</pre>
<ol class="callouts">
<li><span>1</span><span>h2 sees all four frames, the same sequence as <a href="../00-orientation/guide#s11" target="_blank" rel="noopener">Lab 00 step 11</a>.</span></li>
<li><span>2</span><span>h3 sees <strong>only</strong> the ARP question, the one addressed to everyone. (h4 sees the same, if you check.)</span></li>
<li><span>3</span><span>The switch learned two things: <code>…:01</code> (h1) is behind <code>eth1</code>, and <code>…:02</code> (h2) is behind <code>eth2</code>. It knows nothing about h3 and h4, because they haven't sent anything.</span></li>
</ol>
</div>

Here's what happened inside the switch, frame by frame:

<div class="tbl">
<table>
<thead><tr><th>Frame</th><th>Came in on</th><th>Switch learns</th><th>Destination MAC</th><th>Switch sends it out of</th></tr></thead>
<tbody>
<tr><td>1. ARP question, h1 → everyone</td><td><code>eth1</code></td><td><code>…:01</code> is on <code>eth1</code></td><td><code>ff:ff:ff:ff:ff:ff</code> (everyone)</td><td><strong>eth2, eth3, eth4</strong>: every port except the one it came in on</td></tr>
<tr><td>2. ARP answer, h2 → h1</td><td><code>eth2</code></td><td><code>…:02</code> is on <code>eth2</code></td><td><code>…:01</code>, in the table</td><td><strong>eth1</strong> only</td></tr>
<tr><td>3. Ping, h1 → h2</td><td><code>eth1</code></td><td>(already known)</td><td><code>…:02</code>, in the table</td><td><strong>eth2</strong> only</td></tr>
<tr><td>4. Reply, h2 → h1</td><td><code>eth2</code></td><td>(already known)</td><td><code>…:01</code>, in the table</td><td><strong>eth1</strong> only</td></tr>
</tbody>
</table>
</div>

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 250" role="img" aria-label="Left: flooding, a frame from h1 goes out of all three other ports. Right: forwarding, a frame from h1 goes only to h2's port.">
<defs><marker id="l1fl" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-accent"/></marker><marker id="l1in" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l2"/></marker></defs>
<text x="190" y="20" text-anchor="middle" class="lbl-b">Flood: destination is everyone or unknown</text>
<rect x="150" y="105" width="80" height="44" rx="8" class="mgbar"/><text x="190" y="132" text-anchor="middle" class="lbl-b">sw</text>
<circle cx="60" cy="60" r="22" class="box"/><text x="60" y="65" text-anchor="middle" class="lbl-b">h1</text>
<circle cx="320" cy="60" r="22" class="box"/><text x="320" y="65" text-anchor="middle" class="lbl-b">h2</text>
<circle cx="60" cy="200" r="22" class="box"/><text x="60" y="205" text-anchor="middle" class="lbl-b">h3</text>
<circle cx="320" cy="200" r="22" class="box"/><text x="320" y="205" text-anchor="middle" class="lbl-b">h4</text>
<line x1="80" y1="72" x2="150" y2="110" class="s-l2" stroke-width="3" marker-end="url(#l1in)"/>
<line x1="230" y1="110" x2="300" y2="72" class="cable" stroke-width="3" marker-end="url(#l1fl)"/>
<line x1="150" y1="145" x2="80" y2="188" class="cable" stroke-width="3" marker-end="url(#l1fl)"/>
<line x1="230" y1="145" x2="300" y2="188" class="cable" stroke-width="3" marker-end="url(#l1fl)"/>
<text x="190" y="242" text-anchor="middle" class="lbl-sm">copies go out of every port except the one it came in on</text>
<text x="570" y="20" text-anchor="middle" class="lbl-b">Forward: destination is in the table</text>
<rect x="530" y="105" width="80" height="44" rx="8" class="mgbar"/><text x="570" y="132" text-anchor="middle" class="lbl-b">sw</text>
<circle cx="440" cy="60" r="22" class="box"/><text x="440" y="65" text-anchor="middle" class="lbl-b">h1</text>
<circle cx="700" cy="60" r="22" class="box"/><text x="700" y="65" text-anchor="middle" class="lbl-b">h2</text>
<circle cx="440" cy="200" r="22" class="box"/><text x="440" y="205" text-anchor="middle" class="lbl-b">h3</text>
<circle cx="700" cy="200" r="22" class="box"/><text x="700" y="205" text-anchor="middle" class="lbl-b">h4</text>
<line x1="460" y1="72" x2="530" y2="110" class="s-l2" stroke-width="3" marker-end="url(#l1in)"/>
<line x1="610" y1="110" x2="680" y2="72" class="cable" stroke-width="3" marker-end="url(#l1fl)"/>
<line x1="530" y1="145" x2="460" y2="188" class="cable-thin"/>
<line x1="610" y1="145" x2="680" y2="188" class="cable-thin"/>
<text x="570" y="242" text-anchor="middle" class="lbl-sm">one copy, out of one port; h3 and h4 never see it</text>
</svg>
</div>
<figcaption>Teal: where the frame came in. Blue: where the switch sent it.</figcaption>
</figure>

That's the whole job. Every switch you'll ever meet, from this Linux bridge to a data-center switch with hundreds of ports, starts from the same three rules:

<div class="aside rule col">
<strong>A switch's three rules</strong>
<ol class="bul">
<li><strong>Learn.</strong> When a frame arrives, note its <em>source</em> MAC and the port it came in on.</li>
<li><strong>Forward.</strong> If the <em>destination</em> MAC is in the table, send the frame out of that port only. (If that's the port it came in on, drop it: it's already where it needs to be.)</li>
<li><strong>Flood.</strong> If the destination is everyone (<code>ff:ff:ff:ff:ff:ff</code>) or isn't in the table, send a copy out of every port except the one it came in on.</li>
</ol>
</div>

Notice that the switch learns from the *source* address. It never asks anyone where they are. It just pays attention to who's talking, and from where. Which means a machine that never sends anything never shows up in the table.

<div class="aside myth col">
<strong>Myth: "The switch's MAC table and the ARP table are the same thing"</strong>
<p>They sound alike, and they're both lists of MAC addresses, so people mix them up constantly. They answer different questions, and live on different machines:</p>
<div class="tbl"><table>
<thead><tr><th></th><th>Neighbor (ARP) table</th><th>Switch's MAC table</th></tr></thead>
<tbody>
<tr><td>Lives on</td><td>Each <strong>host</strong></td><td>The <strong>switch</strong></td></tr>
<tr><td>Maps</td><td>IP address → MAC address</td><td>MAC address → port</td></tr>
<tr><td>Question it answers</td><td>"Which MAC should I put on this frame?"</td><td>"Which port should this frame go out of?"</td></tr>
<tr><td>Filled in by</td><td>Asking (ARP questions)</td><td>Listening (source MACs of frames)</td></tr>
<tr><td>Show it with</td><td><code>ip neigh</code></td><td><code>bridge fdb show</code></td></tr>
</tbody>
</table></div>
</div>

Now run the ping again, with the captures still going:

<div class="anno">
<div class="cmd">h1 pings h2 twice more. The bystander h3 sees:</div>
<pre><span class="pr">h3 ~ </span>tcpdump -nn -e -i eth1
listening on eth1, link-type EN10MB (Ethernet), snapshot length 262144 bytes
<span class="m ok">(nothing)</span><span class="n">1</span></pre>
<ol class="callouts">
<li><span>1</span><span>Nothing at all. h1 already knows h2's MAC, so there's no ARP question, and the switch knows where both of them are, so it floods nothing.</span></li>
</ol>
</div>

Silence. That's the switch doing its job.

### 7. Watch it learn, and forget {#s7}

You can watch the table change live, instead of checking it afterward.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<span class="where">Window 5 (your computer): leave running</span>
<div class="cmd-line"><span class="pr">$ </span>docker exec -it clab-lab01-sw bridge monitor fdb</div>
<dl class="parts">
<dt>bridge monitor fdb</dt><dd>Print a line every time the MAC table changes. Like tcpdump, it keeps going until <kbd>Ctrl</kbd>+<kbd>C</kbd>, and like tcpdump it needs <code>-it</code> to print as things happen.</dd>
</dl>
</div>
<div class="cmd-item">
<span class="where">Window 4 (h3)</span>
<div class="cmd-line"><span class="pr">h3 ~ </span>ping -c 1 10.1.0.4</div>
<p class="why">h3 and h4 haven't said anything yet. Make them talk.</p>
</div>
</div>

<div class="anno">
<div class="cmd">window 5, as h3 pings h4</div>
<pre><span class="m l2">02:00:00:00:00:03</span> dev eth3 master br0<span class="n">1</span>
02:00:00:00:00:04 dev eth4 master br0</pre>
<ol class="callouts">
<li><span>1</span><span>The moment h3's first frame arrives, the switch learns h3. Then h4 answers, and it learns h4. The table now has all four hosts.</span></li>
</ol>
</div>

Entries don't stay forever. Each one expires if its MAC hasn't been heard from for a while. This is called **ageing**. Why bother forgetting? Because machines move. Unplug a laptop from one port and plug it into another, and an entry that never expired would keep sending its frames to the old, empty port. Forever.

<div class="cmds">
<div class="title">Commands in this step (continued)</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>ip -d link show br0 | grep -o 'ageing_time [0-9]*'</div>
<dl class="parts">
<dt>ip -d link show br0</dt><dd>Every detail about <code>br0</code> (<a href="../00-orientation/guide#s4" target="_blank" rel="noopener">Lab 00 step 4</a> used <code>-d</code> the same way). It's a lot of output.</dd>
<dt>| grep -o '…'</dt><dd>The <code>|</code> ("pipe") feeds that output into <code>grep</code>, which prints only the part matching the pattern: the words <code>ageing_time</code> and the number after them.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">sw ~ </span>ip link set br0 type bridge ageing_time 1500</div>
<dl class="parts">
<dt>ageing_time 1500</dt><dd>Change how long entries live. The unit is hundredths of a second, so 1500 means 15 seconds.</dd>
</dl>
<p class="why"><b>Why:</b> the default is 5 minutes, and nobody wants to stare at a terminal for 5 minutes.</p>
</div>
</div>

<div class="anno">
<div class="cmd">before the change, then window 5 after about 15 quiet seconds</div>
<pre><span class="pr">sw ~ </span>ip -d link show br0 | grep -o 'ageing_time [0-9]*'
ageing_time <span class="m ac">30000</span><span class="n">1</span>
<span></span>
<span class="m bad">Deleted</span> 02:00:00:00:00:04 dev eth4 master br0 <span class="m bad">stale</span><span class="n">2</span>
Deleted 02:00:00:00:00:03 dev eth3 master br0 stale
Deleted 02:00:00:00:00:02 dev eth2 master br0 stale
Deleted 02:00:00:00:00:01 dev eth1 master br0 stale</pre>
<ol class="callouts">
<li><span>1</span><span>30000 hundredths of a second = 300 seconds = 5 minutes, the default.</span></li>
<li><span>2</span><span>After 15 seconds of silence, every entry expires and gets deleted. The switch is back to knowing nobody, and the next frame for any of them will be flooded again, until it relearns.</span></li>
</ol>
</div>

Put the default back before moving on: `ip link set br0 type bridge ageing_time 30000`.

### 8. Frames for a stranger {#s8}

Rule 3 says the switch floods frames whose destination isn't in the table. You've seen that with the broadcast ARP question. But what about a normal frame, addressed to one specific MAC, that the switch has simply never heard of?

To test it you need a MAC address that nobody in the lab has. h1 won't send to an address it can't find with ARP, so you'll tell it one directly.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<span class="where">Window 2 (h1)</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh add 10.1.0.99 lladdr 02:00:00:00:00:99 dev eth1</div>
<dl class="parts">
<dt>ip neigh add</dt><dd>Add an entry to h1's neighbor table by hand, skipping ARP entirely.</dd>
<dt>10.1.0.99 lladdr 02:00:00:00:00:99</dt><dd>"The IP 10.1.0.99 is at MAC <code>…:99</code>." Neither exists. You're lying to h1, for science.</dd>
<dt>dev eth1</dt><dd>On the lab interface.</dd>
</dl>
</div>
<div class="cmd-item">
<span class="where">Windows 3 and 4 (h2 and h3): captures running, as in step 6. Then in window 2:</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ping -c 2 -W 1 10.1.0.99</div>
</div>
</div>

<details class="predict"><summary>The ping frames are addressed to 02:00:00:00:00:99, a MAC that no machine has. Who receives them?</summary>
<p><strong>Everybody.</strong> The switch has never seen <code>…:99</code> as a source, so it isn't in the table, and rule 3 says: flood. h2, h3 and h4 all get a copy of a frame that isn't for any of them. Each one looks at the destination MAC, sees it isn't its own, and throws the frame away.</p>
</details>

<div class="anno">
<div class="cmd">h2's window and h3's window show the same thing</div>
<pre>02:00:00:00:00:01 &gt; <span class="m bad">02:00:00:00:00:99</span>, ethertype IPv4 (0x0800), length 98: 10.1.0.1 &gt; 10.1.0.99: ICMP echo request<span class="n">1</span>
02:00:00:00:00:01 &gt; 02:00:00:00:00:99, ethertype IPv4 (0x0800), length 98: 10.1.0.1 &gt; 10.1.0.99: ICMP echo request
<span></span>
<span class="pr">sw ~ </span>bridge fdb show br br0 dynamic
02:00:00:00:00:01 dev eth1 master br0<span class="n">2</span></pre>
<ol class="callouts">
<li><span>1</span><span>A frame addressed to <code>…:99</code>, showing up on h2 and h3, which aren't <code>…:99</code>. Every single ping gets flooded.</span></li>
<li><span>2</span><span>The table has h1, which sent the frames, and no <code>…:99</code>, because <code>…:99</code> never sends anything. So the switch never learns it, and keeps flooding. Forever.</span></li>
</ol>
</div>

The switch isn't broken. It's following rule 3 to the letter. When it doesn't know, it guesses that sending copies everywhere is better than losing the frame. That's normally a good bet, because the real owner usually answers, and the flooding stops. Here, there's no owner to answer.

This is called **unknown unicast flooding** ("unicast" means a frame for one specific machine, as opposed to a broadcast for everyone). In real networks it matters for two reasons: it wastes bandwidth on every port, and it shows traffic to machines that were never meant to see it.

Clean up: `ip neigh del 10.1.0.99 dev eth1` in your h1 window.

<div class="takeaways">
<strong>Takeaways from part 4</strong>
<ul>
<li>Three rules: <strong>learn</strong> the source MAC's port, <strong>forward</strong> to a known destination's port, <strong>flood</strong> everything addressed to everyone or to an unknown MAC.</li>
<li>The switch only learns from frames it receives, so a silent machine never appears in its table.</li>
<li>Entries expire (after 5 minutes by default), so a machine that moves to another port is found again.</li>
<li>The switch's MAC table (MAC → port) and a host's neighbor table (IP → MAC) are different tables, on different machines, answering different questions.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>You've seen all three of the switch's rules in action. If you stop here and destroy the lab, rebuild the switch with the commands from the checkpoint at the end of step 5 when you come back.</p>
</div>

## Part 5: Inside the frame

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Read an Ethernet frame byte by byte.</li>
<li>Put names to what you've seen: layer 2 and layer 3.</li>
</ul>
</div>

### 9. Read a frame byte by byte {#s9}

tcpdump has been translating frames into friendly text. Time to see what's actually on the cable.

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<span class="where">Window 3 (h2): start first</span>
<div class="cmd-line"><span class="pr">h2 ~ </span>tcpdump -nn -e -xx -c 3 -i eth1</div>
<dl class="parts">
<dt>-xx</dt><dd>Also print every byte of the frame, in hexadecimal, starting from the very first byte of the Ethernet header.</dd>
<dt>-c 3</dt><dd>Stop by itself after 3 frames. (Same <code>-c</code> as ping: "count.")</dd>
</dl>
</div>
<div class="cmd-item">
<span class="where">Window 2 (h1)</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh flush dev eth1; ping -c 1 10.1.0.2</div>
</div>
</div>

<div class="aside col">
<strong>Reading hexadecimal in 30 seconds</strong>
<p>Hexadecimal ("hex") writes numbers with 16 digits: <code>0</code>–<code>9</code>, then <code>a</code>–<code>f</code> for 10–15. Two hex digits make one <strong>byte</strong> (0–255): <code>00</code> = 0, <code>0a</code> = 10, <code>10</code> = 16, <code>ff</code> = 255. tcpdump groups the bytes in pairs (<code>0200</code> is two bytes, <code>02</code> and <code>00</code>), and the number on the left of each line, like <code>0x0010</code>, is how many bytes into the frame that line starts, also in hex. <code>0x0010</code> is byte 16.</p>
</div>

<div class="anno">
<div class="cmd">window 3: the ARP question and the ping, byte by byte (the ARP answer is skipped)</div>
<pre>02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 10.1.0.2 tell 10.1.0.1
	0x0000:  <span class="m l2">ffff ffff ffff</span><span class="n">1</span> <span class="m l2">0200 0000 0001</span><span class="n">2</span> <span class="m ac">0806</span><span class="n">3</span> 0001
	0x0010:  0800 0604 0001 0200 0000 0001 <span class="m l3">0a01 0001</span><span class="n">4</span>
	0x0020:  0000 0000 0000 <span class="m l3">0a01 0002</span>
<span></span>
02:00:00:00:00:01 &gt; 02:00:00:00:00:02, ethertype IPv4 (0x0800), length 98: 10.1.0.1 &gt; 10.1.0.2: ICMP echo request
	0x0000:  <span class="m l2">0200 0000 0002</span> <span class="m l2">0200 0000 0001</span> <span class="m ac">0800</span><span class="n">5</span> <span class="m l3">45</span><span class="n">6</span>00
	0x0010:  0054 9e62 4000 4001 8842 <span class="m l3">0a01 0001</span><span class="n">7</span> <span class="m l3">0a01</span>
	0x0020:  <span class="m l3">0002</span> <span class="m l4">08</span><span class="n">8</span>00 290f 2a31 0001 e484 0b6b 0000
	<span class="dim">0x0030:  0000 effb 0600 0000 0000 1011 1213 1415   … (the rest is ping's filler)</span></pre>
<ol class="callouts">
<li><span>1</span><span><strong>Bytes 0–5: destination MAC.</strong> <code>ff ff ff ff ff ff</code>, everyone. It's the very first thing in the frame, so a switch can decide where the frame goes before the rest has even arrived.</span></li>
<li><span>2</span><span><strong>Bytes 6–11: source MAC.</strong> <code>02 00 00 00 00 01</code>, h1. This is what the switch learns from (rule 1).</span></li>
<li><span>3</span><span><strong>Bytes 12–13: EtherType.</strong> What's inside the frame. <code>0806</code> means ARP, and <code>0800</code> means an IP packet. tcpdump reads this field to decide how to describe the rest. That's the <code>ethertype</code> column you've been reading since <a href="../00-orientation/guide#s11" target="_blank" rel="noopener">Lab 00 step 11</a>.</span></li>
<li><span>4</span><span>Inside the ARP message: h1's IP address. <code>0a 01 00 01</code> is 10, 1, 0, 1, so 10.1.0.1. An IP address is just four bytes. The target, <code>0a01 0002</code>, is 10.1.0.2. (The ARP message also carries both MACs, plus a few bytes saying "Ethernet," "IPv4," and "this is a question." The answer to it says <code>0002</code> in that spot instead of <code>0001</code>.)</span></li>
<li><span>5</span><span>The ping frame: to h2, from h1, EtherType <code>0800</code>, an IP packet.</span></li>
<li><span>6</span><span>The IP packet starts here, at byte 14. <code>45</code> means "IPv4, with a standard 20-byte header."</span></li>
<li><span>7</span><span>Bytes 26–29 and 30–33: the IP packet's source (10.1.0.1) and destination (10.1.0.2).</span></li>
<li><span>8</span><span>Byte 34: the ICMP message, the ping itself, begins. <code>08</code> means "echo request." A reply has <code>00</code> here.</span></li>
</ol>
</div>

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 150" role="img" aria-label="An Ethernet frame: 6 bytes destination MAC, 6 bytes source MAC, 2 bytes EtherType, then the payload of 46 to 1500 bytes, then a 4-byte checksum.">
<rect x="20" y="40" width="120" height="50" rx="4" style="fill: var(--g-l2-soft); stroke: var(--g-l2)"/><text x="80" y="62" text-anchor="middle" class="lbl-b t-l2">to (MAC)</text><text x="80" y="80" text-anchor="middle" class="lbl-sm">6 bytes</text>
<rect x="140" y="40" width="120" height="50" rx="4" style="fill: var(--g-l2-soft); stroke: var(--g-l2)"/><text x="200" y="62" text-anchor="middle" class="lbl-b t-l2">from (MAC)</text><text x="200" y="80" text-anchor="middle" class="lbl-sm">6 bytes</text>
<rect x="260" y="40" width="90" height="50" rx="4" style="fill: var(--g-l2-soft); stroke: var(--g-l2)"/><text x="305" y="62" text-anchor="middle" class="lbl-b t-l2">type</text><text x="305" y="80" text-anchor="middle" class="lbl-sm">2 bytes</text>
<rect x="350" y="40" width="300" height="50" rx="4" style="fill: var(--g-l3-soft); stroke: var(--g-l3)"/><text x="500" y="62" text-anchor="middle" class="lbl-b t-l3">payload: an ARP message, an IP packet, …</text><text x="500" y="80" text-anchor="middle" class="lbl-sm">46 to 1500 bytes (usually)</text>
<rect x="650" y="40" width="90" height="50" rx="4" class="note"/><text x="695" y="62" text-anchor="middle" class="lbl-b">check</text><text x="695" y="80" text-anchor="middle" class="lbl-sm">4 bytes</text>
<text x="185" y="118" text-anchor="middle" class="lbl-sm">the Ethernet header: 14 bytes, what a switch reads</text>
<text x="695" y="118" text-anchor="middle" class="lbl-sm">not shown by tcpdump</text>
<line x1="20" y1="104" x2="350" y2="104" class="mg"/>
</svg>
</div>
<figcaption>Every Ethernet frame has this shape. The checksum at the end lets the receiver detect a frame damaged on the way. The network card checks it and strips it off before tcpdump ever sees the frame.</figcaption>
</figure>

The payload has a size limit called the **MTU** (maximum transmission unit). On most real Ethernet networks it's 1500 bytes. Run `ip link show eth1` on h1 and you'll see `mtu 9500`. containerlab sets its virtual cables to allow much bigger "jumbo" frames, which some data centers use too. Nothing in this lab comes close to either limit.

### 10. Layers: names for what you've seen {#s10}

You've now peeled a frame apart by hand: an Ethernet header, with an IP packet inside, with an ICMP message inside that. Each wrapper does one job and doesn't care about the others:

- **Ethernet** gets the frame across *one cable or one switch*, using MAC addresses.
- **IP** gets the packet to the right *machine*, possibly far away, using IP addresses.
- **ICMP** is the message itself: "echo request," a ping.

Networking calls these wrappers **layers**, and it numbers them. The point of layers is that each one can change without the others noticing. Your laptop's Wi-Fi uses different frames from Ethernet, but the IP packet inside is exactly the same, and so is the ping inside that.

There are two standard ways to number the layers. The **TCP/IP model** has four layers and describes how the internet actually works. The older **OSI model** has seven, and nobody builds networks by it anymore, but its numbers became everyone's vocabulary. When an engineer says "that's a layer 2 problem," they mean OSI layer 2.

<div class="tbl">
<table>
<thead><tr><th>OSI layer</th><th>TCP/IP layer</th><th>What it does</th><th>Addresses</th><th>You've met</th></tr></thead>
<tbody>
<tr><td>7 Application <span class="dim">(5–6 are folded in)</span></td><td>Application</td><td>The actual conversation: web pages, DNS lookups</td><td>names, URLs</td><td>not yet (Module 6)</td></tr>
<tr><td>4 Transport</td><td>Transport</td><td>Which program on the machine; reliable delivery</td><td>port numbers</td><td>not yet (Module 6)</td></tr>
<tr><td><strong>3 Network</strong></td><td>Internet</td><td>Getting packets to the right machine, across networks</td><td>IP addresses</td><td>IP, routing tables, ping (ICMP rides here too)</td></tr>
<tr><td><strong>2 Data link</strong></td><td>Link</td><td>Getting frames across one cable or switch</td><td>MAC addresses</td><td>Ethernet frames, switches, this lab</td></tr>
<tr><td>1 Physical</td><td><span class="dim">(part of Link)</span></td><td>Electrical signals, light, radio</td><td>none</td><td>the cable itself</td></tr>
</tbody>
</table>
</div>

And here's a real web request, all wrapped up, as it would cross the lab's cable:

<div class="encap" aria-label="A web request: an Ethernet frame containing an IP packet containing a TCP segment containing an HTTP request">
<div class="layer l2">
<span class="name">Layer 2 · Ethernet frame</span>
<div class="field"><small>to (MAC)</small>02:00:00:00:00:02</div>
<div class="field"><small>from (MAC)</small>02:00:00:00:00:01</div>
<div class="field"><small>type</small>IPv4 (0800)</div>
<div class="layer l3">
<span class="name">Layer 3 · IP packet</span>
<div class="field"><small>from (IP)</small>10.1.0.1</div>
<div class="field"><small>to (IP)</small>10.1.0.2</div>
<div class="layer l4t">
<span class="name">Layer 4 · TCP segment</span>
<div class="field"><small>to (port)</small>80</div>
<div class="layer l7">
<span class="name">Layer 7 · HTTP</span>
<div class="field"><small>request</small>GET /index.html</div>
</div>
</div>
</div>
</div>
</div>

A switch is called a **layer 2 device** because it only reads the outermost wrapper. It looks at the MAC addresses, and never opens the IP packet inside. That's why sw switched your pings without having an IP address: it never needed to know what IP even is.

<div class="aside limit col">
<strong>Where the envelope comparison breaks</strong>
<p>Lab 00 called this "envelopes inside envelopes," and that's still a good picture. But real envelopes are sealed, and headers aren't. Any device can read as deep into a frame as it likes. A switch <em>could</em> read the IP addresses. It just doesn't need to. (Some do. You'll meet "layer 3 switches," which read one wrapper deeper, in Module 5.)</p>
</div>

<div class="aside myth col">
<strong>Myth: "ARP is a layer 3 protocol, because it's about IP addresses"</strong>
<p>Look back at the bytes: ARP rides directly inside an Ethernet frame (EtherType <code>0806</code>), with no IP packet around it. It's a helper that sits between the layers, carrying layer 3 addresses in a layer 2 frame, so it can't be pinned to either one. You'll sometimes hear it jokingly called "layer 2.5."</p>
</div>

<div class="takeaways">
<strong>Takeaways from part 5</strong>
<ul>
<li>An Ethernet frame starts with 14 bytes: destination MAC, source MAC, EtherType.</li>
<li>The EtherType says what's inside: <code>0806</code> for ARP, <code>0800</code> for an IP packet.</li>
<li>Each layer wraps the next. A switch is a layer 2 device: it reads only the Ethernet header, which is why it never needs IP.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>That's the theory done. What's left is breaking things, and a simulator to play with.</p>
</div>

## Part 6: Break it, then play with it

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Recognize three real switching problems from their symptoms, plus one you only do on paper.</li>
<li>Test your understanding of the three rules in a simulator.</li>
</ul>
</div>

### 11. Break it on purpose {#s11}

Here are three problems that really happen on switched networks, plus one you'll only do on paper. **Reset before each one**, so leftovers from the last case don't confuse the next:

<div class="cmds">
<div class="title">Reset commands</div>
<div class="cmd-item">
<span class="where">Window 1 (sw): the switch forgets every MAC</span>
<div class="cmd-line"><span class="pr">sw ~ </span>bridge fdb flush dev br0 dynamic</div>
</div>
<div class="cmd-item">
<span class="where">Windows 2, 3 and 4 (h1, h2, h3): each host forgets its neighbors. Run it in each window.</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh flush dev eth1</div>
</div>
<div class="cmd-item">
<span class="where">Window 5 (your computer): the same for h4, which has no window</span>
<div class="cmd-line"><span class="pr">$ </span>docker exec clab-lab01-h4 ip neigh flush dev eth1</div>
</div>
</div>

<article class="case" id="s11a">
<header><span class="eyebrow">11A · Two machines, one IP address</span><h3>h4 takes h2's IP address</h3></header>
<div class="case-body">
<span class="verdict-chip lies">ping says success, while talking to the wrong machine</span>
<div class="kv">
<span>You run</span><div><pre><span class="pr">$ </span>docker exec clab-lab01-h4 ip addr del 10.1.0.4/24 dev eth1
<span class="pr">$ </span>docker exec clab-lab01-h4 ip addr add 10.1.0.2/24 dev eth1
<span class="pr">h1 ~ </span>ping -c 2 10.1.0.2</pre></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m ok">2 received, 0% packet loss</span></pre><p>Everything looks fine. It isn't.</p></div>
<span>Find it</span><div><pre><span class="pr">h1 ~ </span>tcpdump -nn -e -i eth1 arp      <span class="pr"># (start before the ping)</span>
02:00:00:00:00:01 &gt; ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 10.1.0.2 tell 10.1.0.1, length 28
02:00:00:00:00:04 &gt; 02:00:00:00:00:01, ethertype ARP (0x0806), length 42: <span class="m bad">Reply 10.1.0.2 is-at 02:00:00:00:00:04</span>, length 28
02:00:00:00:00:02 &gt; 02:00:00:00:00:01, ethertype ARP (0x0806), length 42: <span class="m bad">Reply 10.1.0.2 is-at 02:00:00:00:00:02</span>, length 28
<span></span>
<span class="pr">h1 ~ </span>ip neigh show dev eth1
10.1.0.2 lladdr <span class="m bad">02:00:00:00:00:04</span> REACHABLE</pre><p><code>arp</code> at the end of tcpdump means "only show ARP frames." <strong>Two answers</strong> to one question, and h1 kept h4's. Every "ping to h2" is going to h4. <code>arping -D -I eth1 -c 2 10.1.0.2</code> from h3 (<a href="../00-orientation/guide#s12c" target="_blank" rel="noopener">Lab 00, case 12C</a>) reports a reply too: someone already uses this address.</p></div>
<span>Why</span><div><p>The broadcast question reaches everyone, and both machines that claim 10.1.0.2 answer it. h1 believes the answer it accepted, which here was h4's. On a real network the winner can change from minute to minute, so connections to "h2" mysteriously break and recover.</p></div>
<span>Fix</span><div><pre><span class="pr">$ </span>docker exec clab-lab01-h4 ip addr del 10.1.0.2/24 dev eth1
<span class="pr">$ </span>docker exec clab-lab01-h4 ip addr add 10.1.0.4/24 dev eth1</pre><p>Then flush h1's neighbor table, so it stops believing h4.</p></div>
</div>
</div>
</article>

<article class="case" id="s11b">
<header><span class="eyebrow">11B · Two machines, one MAC address</span><h3>h4 takes h2's MAC address</h3></header>
<div class="case-body">
<span class="verdict-chip fails">ping half works, which is worse than not working</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 170" role="img" aria-label="h2 and h4 both use MAC 02:00:00:00:00:02; the switch's table entry for that MAC flips between eth2 and eth4 depending on who spoke last.">
<rect x="20" y="20" width="150" height="54" rx="8" class="box"/><text x="95" y="44" text-anchor="middle" class="lbl-b">h2 on eth2</text><text x="95" y="62" text-anchor="middle" class="lbl-sm mono t-bad">…:00:02</text>
<rect x="20" y="96" width="150" height="54" rx="8" class="box"/><text x="95" y="120" text-anchor="middle" class="lbl-b">h4 on eth4</text><text x="95" y="138" text-anchor="middle" class="lbl-sm mono t-bad">…:00:02 (copied)</text>
<rect x="250" y="40" width="370" height="90" rx="10" class="mgbar"/><text x="435" y="62" text-anchor="middle" class="lbl-b">sw's table entry for …:00:02</text>
<text x="435" y="88" text-anchor="middle" class="lbl mono">h2 speaks → eth2 · h4 speaks → eth4 · h2 speaks → eth2 …</text>
<text x="435" y="112" text-anchor="middle" class="lbl-sm t-bad">frames for h2 go wherever the entry points right now</text>
<line x1="170" y1="47" x2="250" y2="70" class="s-bad"/><line x1="170" y1="123" x2="250" y2="100" class="s-bad"/>
</svg>
</div>
</figure>
<div class="kv">
<span>You run</span><div><pre><span class="pr">$ </span>docker exec clab-lab01-h4 ip link set eth1 address 02:00:00:00:00:02
<span class="pr">h2 ~ </span>ping -c 1 10.1.0.1
<span class="pr">$ </span>docker exec clab-lab01-h4 ping -c 1 10.1.0.1</pre></div>
<span>You see</span><div><pre><span class="pr">sw ~ </span>bridge fdb show br br0 dynamic | grep 02:00:00:00:00:02
02:00:00:00:00:02 dev <span class="m bad">eth2</span> master br0      <span class="pr"># after h2 speaks</span>
02:00:00:00:00:02 dev <span class="m bad">eth4</span> master br0      <span class="pr"># after h4 speaks</span></pre><p>Same MAC, different port, depending on who spoke last. This is called <strong>MAC flapping</strong>.</p></div>
<span>Find it</span><div><pre><span class="pr">h1 ~ </span>ping -c 20 -i 0.2 10.1.0.2      <span class="pr"># while h4 keeps pinging h1 now and then</span>
20 packets transmitted, 7 received, <span class="m bad">65% packet loss</span></pre><p>(<code>-i 0.2</code> sends a ping every 0.2 seconds instead of every second.) Some pings get through and most don't. Run <code>bridge monitor fdb</code> on sw and you'll watch the entry flip back and forth.</p></div>
<span>Why</span><div><p>Rule 1: the switch learns from source MACs, and always believes the latest frame. With two machines using one MAC, it can't win. Every time one speaks, the entry moves, and the other one's traffic goes to the wrong port, where it's ignored.</p></div>
<span>Fix</span><div><pre><span class="pr">$ </span>docker exec clab-lab01-h4 ip link set eth1 address 02:00:00:00:00:04</pre><p>On real networks, duplicate MACs usually come from cloned virtual machines. Real switches log MAC flapping as a warning for exactly this reason.</p></div>
</div>
</div>
</article>

<article class="case" id="s11c">
<header><span class="eyebrow">11C · Cabled, but not switched</span><h3>A port is removed from the bridge</h3></header>
<div class="case-body">
<span class="verdict-chip fails">h3 is cut off, while every light says UP</span>
<div class="kv">
<span>You run</span><div><pre><span class="pr">sw ~ </span>ip link set eth3 nomaster
<span class="pr">h3 ~ </span>ping -c 2 -W 1 10.1.0.1</pre><p><code>nomaster</code> is the opposite of <code>master br0</code>: it detaches the port from the bridge.</p></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m bad">0 received, 100% packet loss</span>
<span></span>
<span class="pr">h3 ~ </span>ip neigh show dev eth1
10.1.0.1 <span class="m bad">INCOMPLETE</span></pre></div>
<span>Find it</span><div><pre><span class="pr">sw ~ </span>bridge link show
133: eth1@if134: … master br0 state forwarding …
140: eth2@if141: … master br0 state forwarding …
138: eth4@if139: … master br0 state forwarding …     <span class="pr"># no eth3</span></pre><p>h3's ARP question arrives at sw's <code>eth3</code> and stops there, exactly like step 4. <code>ip -br link</code> on both h3 and sw still says <code>UP</code>.</p></div>
<span>Why</span><div><p>The cable is fine. The port just isn't part of the switch anymore. On real switches the equivalent is a port that's administratively disabled or placed in the wrong group, and it's one of the first things to check when a single machine can't reach anything.</p></div>
<span>Fix</span><div><pre><span class="pr">sw ~ </span>ip link set eth3 master br0</pre></div>
</div>
</div>
</article>

<article class="case" id="s11d">
<header><span class="eyebrow">11D · On paper only</span><h3>Two switches, two cables</h3></header>
<div class="case-body">
<span class="verdict-chip fails">the network melts down, eventually</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 200" role="img" aria-label="Two switches joined by two cables; a broadcast flooded out of both cables comes back around, forever.">
<defs><marker id="l1lp" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-bad"/></marker></defs>
<rect x="120" y="70" width="110" height="60" rx="10" class="mgbar"/><text x="175" y="105" text-anchor="middle" class="lbl-b">switch A</text>
<rect x="410" y="70" width="110" height="60" rx="10" class="mgbar"/><text x="465" y="105" text-anchor="middle" class="lbl-b">switch B</text>
<line x1="230" y1="85" x2="410" y2="85" class="cable" stroke-width="3"/><line x1="230" y1="115" x2="410" y2="115" class="cable" stroke-width="3"/>
<path d="M 240 75 C 300 40, 350 40, 400 75" class="s-bad" marker-end="url(#l1lp)"/>
<path d="M 400 125 C 350 160, 300 160, 240 125" class="s-bad" marker-end="url(#l1lp)"/>
<circle cx="60" cy="100" r="24" class="box"/><text x="60" y="105" text-anchor="middle" class="lbl-b">h1</text><line x1="84" y1="100" x2="120" y2="100" class="cable" stroke-width="3"/>
<text x="320" y="30" text-anchor="middle" class="lbl-sm t-bad">out of cable 1…</text><text x="320" y="185" text-anchor="middle" class="lbl-sm t-bad">…and back in through cable 2, to be flooded again</text>
</svg>
</div>
</figure>
<div class="kv">
<span>Setup</span><div><p>Someone joins two switches with two cables, "for redundancy." Then h1 sends a broadcast: an ARP question.</p></div>
<span>Follow it</span><div><p>Switch A floods it out of every other port, so out of <em>both</em> cables to B (rule 3). B receives two copies and floods each one out of every other port, including the other cable back to A. A receives them and floods them again. Nothing in an Ethernet frame counts how many times it's been passed along, so they never die out. Every broadcast adds more copies, until the cables are full and the switches' tables flap constantly (11B, on every MAC at once).</p></div>
<span>Name</span><div><p>A <strong>broadcast storm</strong>. It's the classic way to take down an entire network with one cable.</p></div>
<span>Fix</span><div><p>A protocol called <strong>Spanning Tree</strong>, which finds loops and switches off just enough ports to break them. That's Module 5. Until then: one path between any two switches.</p></div>
</div>
</div>
</article>

<div class="tbl">
<table>
<thead><tr><th>Symptom</th><th>First command to run</th><th>Likely case</th></tr></thead>
<tbody>
<tr><td>Ping works, but <code>ip neigh</code> shows a MAC you don't expect</td><td><code>tcpdump -nn -e -i eth1 arp</code>: count the answers</td><td>11A</td></tr>
<tr><td>Some pings work and some don't, at random</td><td><code>bridge monitor fdb</code> on the switch: is one MAC jumping between ports?</td><td>11B</td></tr>
<tr><td>One machine reaches nothing, everything says <code>UP</code></td><td><code>bridge link show</code> on the switch: is its port listed?</td><td>11C</td></tr>
<tr><td>Everything slows to a crawl right after someone adds a cable</td><td>Look for two paths between two switches</td><td>11D</td></tr>
</tbody>
</table>
</div>

### 12. Try it yourself: the switch simulator {#s12}

This follows the same three rules as your bridge. Start with **Replay the first ping**, and compare each frame with the table in step 6. Then send your own frames: try a frame to "a MAC nobody has," then let the entries age out and send again, then tick the duplicate-MAC box and alternate frames from h2 and h4.

<SwitchSimulator />

<div class="takeaways">
<strong>Takeaways from part 6</strong>
<ul>
<li>Duplicate IP: two answers to one ARP question, and pings that "work" while reaching the wrong machine.</li>
<li>Duplicate MAC: the switch's table flips between ports, and traffic randomly goes to the wrong one.</li>
<li>Detached port: everything says <code>UP</code>, and the machine reaches nothing.</li>
<li>Two paths between two switches create a loop, and broadcasts circle forever. Spanning Tree (Module 5) prevents it.</li>
</ul>
</div>

### Cheat sheet {#cheat}

<div class="tbl">
<table>
<thead><tr><th>Question / task</th><th>Command</th><th>Where</th></tr></thead>
<tbody>
<tr><td>Build a switch</td><td><code>ip link add br0 type bridge</code> · <code>ip link set br0 up</code> · <code>ip link set eth1 master br0</code> (per port)</td><td>sw</td></tr>
<tr><td>Which ports are part of the switch?</td><td><code>bridge link show</code></td><td>sw</td></tr>
<tr><td>What has the switch learned?</td><td><code>bridge fdb show br br0 dynamic</code></td><td>sw</td></tr>
<tr><td>Watch it learn live</td><td><code>docker exec -it clab-lab01-sw bridge monitor fdb</code></td><td>your computer</td></tr>
<tr><td>Make the switch forget</td><td><code>bridge fdb flush dev br0 dynamic</code></td><td>sw</td></tr>
<tr><td>How long do entries live?</td><td><code>ip -d link show br0 | grep -o 'ageing_time [0-9]*'</code> (hundredths of a second)</td><td>sw</td></tr>
<tr><td>Change it</td><td><code>ip link set br0 type bridge ageing_time 1500</code></td><td>sw</td></tr>
<tr><td>Detach / reattach a port</td><td><code>ip link set eth3 nomaster</code> · <code>ip link set eth3 master br0</code></td><td>sw</td></tr>
<tr><td>Change an interface's MAC</td><td><code>ip link set eth1 address 02:00:00:00:00:01</code></td><td>a host</td></tr>
<tr><td>Add a neighbor entry by hand</td><td><code>ip neigh add 10.1.0.99 lladdr 02:00:00:00:00:99 dev eth1</code> · <code>ip neigh del 10.1.0.99 dev eth1</code></td><td>a host</td></tr>
<tr><td>See frames, with bytes</td><td><code>tcpdump -nn -e -xx -c 3 -i eth1</code></td><td>anywhere</td></tr>
<tr><td>See only ARP</td><td><code>tcpdump -nn -e -i eth1 arp</code></td><td>anywhere</td></tr>
</tbody>
</table>
</div>

### Check yourself {#self-check}

Try to answer each one before opening it.

**1.** A switch has just been switched on. h1 sends a frame to h3. Which hosts receive it?

<details class="answer"><summary>Answer</summary><p>Every host except h1. The table is empty, so h3's MAC is unknown, and the switch floods (rule 3). It does learn h1's port from the frame, though (rule 1).</p></details>

**2.** h2 has been completely silent since the switch started. Is its MAC in the switch's table?

<details class="answer"><summary>Answer</summary><p>No. The switch only learns from source MACs of frames it receives. A machine that never sends never appears.</p></details>

**3.** Which table would you check to find out which <em>port</em> h4 is behind, and on which machine?

<details class="answer"><summary>Answer</summary><p>The switch's MAC table (<code>bridge fdb show</code>), on the switch. The neighbor table (<code>ip neigh</code>) on a host maps IP to MAC and knows nothing about ports.</p></details>

**4.** In a captured frame, which two bytes tell you whether it carries ARP or IP?

<details class="answer"><summary>Answer</summary><p>Bytes 12–13, the EtherType: <code>0806</code> for ARP, <code>0800</code> for IPv4.</p></details>

**5.** Why does a switch not need an IP address to do its job?

<details class="answer"><summary>Answer</summary><p>It works at layer 2: it only reads the Ethernet header's MAC addresses to decide which port a frame goes out of. IP addresses are one layer deeper, inside the frame, and the switch never needs to look at them.</p></details>

**You've finished the guide when you can, without the walkthrough (the cheat sheet is fine):**

<ul class="checks">
<li>build a switch from a plain Linux box, and show which ports belong to it</li>
<li>predict which hosts will see each frame of a first ping, then confirm it with tcpdump</li>
<li>explain the three rules, and why a switch floods frames to an unknown MAC</li>
<li>tell a switch's MAC table from a host's neighbor table</li>
<li>point out the destination MAC, source MAC and EtherType in raw bytes</li>
<li>name the case from step 11 when you see its symptom</li>
</ul>

<footer>
<p><strong>Next:</strong> the <a href="EXERCISES">exercises</a> for this lab. They practice the same skills with different hosts and addresses, and add a couple of twists.</p>
<p>Comes back in: IP addressing in depth in Module 2 · routers, the layer 3 device, in Module 3 · switches talking to switches, VLANs and Spanning Tree in Module 5.</p>
</footer>
