---
title: Connect Two Linux Hosts
outline: [2, 3]
---

# Connect Two Linux Hosts

<p class="eyebrow">Lab 00 guide</p>

In this lab you build the smallest possible network: two Linux computers joined by a single cable. You'll start the lab, look at how each computer connects to the network, give both computers addresses, and send a ping from one to the other. Then you'll watch that ping cross the cable frame by frame, and break the setup in five common ways so you can recognize each mistake later.

The two computers are named **h1** and **h2**, short for "host 1" and "host 2." Step 1 shows where those names come from.

**What you'll learn**

- what network interfaces and cables are, and how to inspect them
- MAC addresses, IP addresses, and what a prefix like `/24` means
- how a computer decides where to send traffic (its routing table)
- how computers find each other's MAC addresses (ARP)
- how to watch traffic with `tcpdump`, and diagnose common addressing mistakes

**You'll need:** a Linux terminal with Docker and containerlab installed, plus a copy of this course. If you don't have those yet, start with [Set up your computer](../../SETUP.md). About an hour if you run everything, 25 minutes to just read.

## Before you start

### 0. How to read this guide {#conventions}

<div class="conv">
<div>
<strong>Commands on your computer</strong>
<div class="cmd-line"><span class="pr">$ </span>containerlab deploy</div>
<p>A line starting with <code>$</code> runs in a normal terminal on your computer. Type only what comes <em>after</em> the <code>$</code>. If your prompt says <code>h1 ~</code>, you're inside h1, not on your computer: type <code>exit</code> first.</p>
</div>
<div>
<strong>Commands inside a lab machine</strong>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip -br link</div>
<p>A line starting with <code>h1 ~</code> runs <em>inside</em> h1. Step 2 shows how to get there. Again, type only what comes after it.</p>
</div>
<div>
<strong>Output</strong>
<p>Lines with no <code>$</code> or <code>h1 ~</code> in front are what the computer prints back. Don't type them.</p>
<p>Your numbers (interface numbers, MAC addresses, management IPs) will differ from the ones shown here. The <em>shape</em> of the output will match.</p>
</div>
</div>
<div class="col">
<p>Every step has a <strong>Commands in this step</strong> box that breaks each command into its parts and says why you'd run it. Output is annotated with small numbers. Anything marked <span class="tag-ignore">ignore for now</span> is real, but you don't need it yet.</p>
<p>One color code runs through the whole guide: <span class="chip l2">teal = Ethernet / MAC addresses</span> <span class="chip l3">amber = IP addresses</span> <span class="chip l4">violet = ping</span> <span class="chip bad">red = where it breaks</span>.</p>
<p>Software analogies appear in violet-edged boxes. Skip them if they don't help.</p>
<p>Every command and output sits in a small terminal window. Its title bar names the machine it runs on, and next to each command there's a little map of the lab with that machine lit up, so you can always tell where you are. The dashed box labelled <strong>you</strong> is your own computer, outside the lab.</p>
</div>

## Part 1: Start the lab

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Read the lab's topology file and start the lab.</li>
<li>Learn the two networks every node is on, and reach h1 from your own computer.</li>
<li>Open a shell inside a lab machine.</li>
</ul>
</div>

### 1. Meet the lab, then start it {#s1}

<div class="col">
<p>The lab's machines aren't real computers. Each one is a <strong>container</strong>: a small, sealed-off pretend computer running inside your real one, with its own programs and its own network settings. <strong>Docker</strong> is the program that runs containers, and <strong>containerlab</strong> is a program that uses Docker to build whole networks out of them.</p>
<p>A containerlab lab is described by one text file, <code>topology.clab.yml</code>. It lists the machines (each one is called a <strong>node</strong>) and the cables between them. Every name you'll use in this guide comes from that file, so look at it first.</p>
</div>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>cd labs/00-orientation</div>
<dl class="parts">
<dt>cd</dt><dd>"Change directory": move your terminal into a folder.</dd>
<dt>labs/00-orientation</dt><dd>The Lab 00 folder, relative to the top of this repo.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>cat topology.clab.yml</div>
<dl class="parts">
<dt>cat</dt><dd>Prints a file's contents to the terminal. It only reads the file and changes nothing.</dd>
<dt>topology.clab.yml</dt><dd>The file that describes the lab.</dd>
</dl>
<p class="why"><b>Why:</b> to see what you're about to build before you build it.</p>
</div>
</div>
<div class="anno">
<div class="cmd">output of <b>cat topology.clab.yml</b> (comments removed)</div>
<pre>name: <span class="m ac">lab00</span><span class="n">1</span>
<span></span>
topology:
  nodes:
    <span class="m ac">h1</span><span class="n">2</span>:
      kind: <span class="m ac">linux</span><span class="n">3</span>
      image: <span class="dim">nicolaka/netshoot:v0.17</span><span class="n">4</span>
    <span class="m ac">h2</span>:
      kind: linux
      image: <span class="dim">nicolaka/netshoot:v0.17</span>
<span></span>
  links:
    - endpoints: [<span class="m ac">"h1:eth1", "h2:eth1"</span>]<span class="n">5</span></pre>
<ol class="callouts">
<li><span>1</span><span><strong>The lab's name.</strong> It becomes part of every container's name in a moment.</span></li>
<li><span>2</span><span><strong>A node's name.</strong> The lab author picked <code>h1</code>. It's just a label: rename it <code>alice</code> here and every command in this guide would say <code>alice</code> instead.</span></li>
<li><span>3</span><span><strong>What kind of machine it is.</strong> <code>linux</code> means a plain Linux computer.</span></li>
<li class="ignore"><span>4</span><span><span class="tag-ignore">ignore for now</span>Which software package the container starts from. <code>netshoot</code> is Linux with a big set of network tools already installed, and <code>v0.17</code> is its version. Naming an exact version means everyone gets the same tools, and the same output as this guide.</span></li>
<li><span>5</span><span><strong>A cable.</strong> It joins h1's interface <code>eth1</code> to h2's interface <code>eth1</code>. (An <em>interface</em> is a network connection point on a machine, explained in step 3.)</span></li>
</ol>
</div>
<div class="aside col">
<strong>Why "h1" and "h2"?</strong>
<p>They're short for "host 1" and "host 2." In networking, a <strong>host</strong> is any machine that sends and receives its own traffic: a laptop, a server, a phone. Numbering hosts h1, h2, h3… is a common convention in labs and textbooks.</p>
</div>
<div class="cmds">
<div class="title">Commands in this step (continued)</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>containerlab deploy</div>
<dl class="parts">
<dt>containerlab</dt><dd>The program that builds network labs out of containers.</dd>
<dt>deploy</dt><dd>"Build and start the lab described in this folder." It finds <code>topology.clab.yml</code> by itself.</dd>
</dl>
<p class="why"><b>Why:</b> the file is only a description, and nothing exists until you deploy. This creates the containers and the cables between them.</p>
</div>
</div>
<div class="anno">
<div class="cmd">output of <b>containerlab deploy</b> (the table at the end, trimmed)</div>
<pre>│ <span class="m ac">Name</span><span class="n">1</span>            │ <span class="m ac">Kind/Image</span><span class="n">2</span>                  │ <span class="m ac">State</span><span class="n">3</span>   │ <span class="m ac">IPv4/6 Address</span><span class="n">4</span>    │
│ clab-lab00-h1   │ linux                       │ running │ 172.20.20.2       │
│ clab-lab00-h2   │ linux                       │ running │ 172.20.20.3       │</pre>
<ol class="callouts">
<li><span>1</span><span><strong>Container name.</strong> containerlab names each container <code>clab-</code> + the lab name + <code>-</code> + the node name. So lab <code>lab00</code> + node <code>h1</code> = <code>clab-lab00-h1</code>. You'll type these names often.</span></li>
<li><span>2</span><span><strong>Kind</strong>, copied from the topology file: <code>linux</code> for both.</span></li>
<li><span>3</span><span><strong>State.</strong> <code>running</code> means it started.</span></li>
<li><span>4</span><span><strong>Management address.</strong> The address you use to reach each node. It isn't part of the experiment (see below).</span></li>
</ol>
</div>
<figure>
<div class="fig-box">
<svg viewBox="0 0 760 330" role="img" aria-label="h1 and h2 are joined directly by a lab cable between their eth1 interfaces, and separately each eth0 connects down to a shared management network on your computer.">
<defs>
<marker id="arrowM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-mgmt"/></marker>
</defs>
<rect x="50" y="30" width="230" height="160" rx="10" class="box"/>
<text x="70" y="58" class="lbl-b">h1</text>
<text x="70" y="76" class="lbl-sm">a Linux container</text>
<circle cx="95" cy="120" r="13" class="port"/>
<text x="95" y="124" text-anchor="middle" class="lbl-sm mono">lo</text>
<rect x="262" y="78" width="36" height="24" rx="4" class="port"/>
<text x="280" y="94" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="147" y="172" width="36" height="24" rx="4" class="port"/>
<text x="165" y="188" text-anchor="middle" class="lbl-sm mono">eth0</text>
<text x="190" y="166" class="lbl-sm mono">172.20.20.2</text>
<rect x="480" y="30" width="230" height="160" rx="10" class="box"/>
<text x="690" y="58" text-anchor="end" class="lbl-b">h2</text>
<text x="690" y="76" text-anchor="end" class="lbl-sm">a Linux container</text>
<circle cx="665" cy="120" r="13" class="port"/>
<text x="665" y="124" text-anchor="middle" class="lbl-sm mono">lo</text>
<rect x="462" y="78" width="36" height="24" rx="4" class="port"/>
<text x="480" y="94" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="577" y="172" width="36" height="24" rx="4" class="port"/>
<text x="595" y="188" text-anchor="middle" class="lbl-sm mono">eth0</text>
<text x="570" y="166" text-anchor="end" class="lbl-sm mono">172.20.20.3</text>
<line x1="298" y1="90" x2="462" y2="90" class="cable"/>
<text x="380" y="120" text-anchor="middle" class="lbl-b t-accent">lab cable</text>
<text x="380" y="138" text-anchor="middle" class="lbl-sm">no addresses yet</text>
<text x="380" y="156" text-anchor="middle" class="lbl-sm">you'll set it up in steps 7–9</text>
<line x1="165" y1="196" x2="165" y2="262" class="mg" marker-end="url(#arrowM)"/>
<line x1="595" y1="196" x2="595" y2="262" class="mg" marker-end="url(#arrowM)"/>
<rect x="50" y="266" width="660" height="46" rx="8" class="mgbar"/>
<text x="70" y="286" class="lbl-b">Management network <tspan class="mono" font-weight="400">172.20.20.0/24</tspan></text>
<text x="70" y="303" class="lbl-sm">runs on your own computer, at 172.20.20.1. containerlab adds it to every node so you can reach them.</text>
</svg>
</div>
<figcaption>What you just built, showing h1 and h2 only. The two machines are connected in two separate ways. The names <code>lo</code>, <code>eth0</code> and <code>eth1</code> are explained in step 3.</figcaption>
</figure>
<div class="col">
<p><strong>The lab cable</strong> joins h1 and h2 directly. It's the network you'll set up, and later break. Right now it has no addresses at all.</p>
<p><strong>The management network</strong> connects every node to your computer. containerlab sets it up automatically, and those are the <code>172.20.20.x</code> addresses in the table. Real networks keep a separate management network too, so engineers can still log in to a device while the main network is broken.</p>
</div>

#### Try it: reach h1 from your computer

<p class="col">Your computer is connected to the management network too, as <code>172.20.20.1</code> in the diagram. So you can already reach every node from your own terminal over that network.</p>
<div class="cmds">
<div class="title">Commands in this step (continued)</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>ping -c 3 172.20.20.2</div>
<dl class="parts">
<dt>ping</dt><dd>Sends a small "are you there?" message and waits for an "I'm here" reply. It's the basic test of whether one machine can reach another.</dd>
<dt>-c 3</dt><dd>"Count": send 3, then stop. Without it, ping keeps going until you press <kbd>Ctrl</kbd>+<kbd>C</kbd>.</dd>
<dt>172.20.20.2</dt><dd>h1's management address, from the last column of the deploy table. Use whatever <em>your</em> table shows for <code>clab-lab00-h1</code>.</dd>
</dl>
<p class="why"><b>Why:</b> to see for yourself that your computer and the lab are connected, and how.</p>
</div>
</div>
<div class="anno">
<div class="cmd">output on your computer</div>
<pre>PING 172.20.20.2 (172.20.20.2) 56(84) bytes of data.
64 bytes from <span class="m l3">172.20.20.2</span><span class="n">1</span>: <span class="dim">icmp_seq=1 ttl=64</span><span class="n">2</span> time=0.123 ms<span class="n">3</span>
64 bytes from 172.20.20.2: <span class="dim">icmp_seq=2 ttl=64</span> time=0.049 ms
64 bytes from 172.20.20.2: <span class="dim">icmp_seq=3 ttl=64</span> time=0.043 ms
<span></span>
--- 172.20.20.2 ping statistics ---
3 packets transmitted, <span class="m ok">3 received, 0% packet loss</span><span class="n">4</span>, time 2085ms</pre>
<ol class="callouts">
<li><span>1</span><span>One line per reply, showing who answered: h1.</span></li>
<li class="ignore"><span>2</span><span><span class="tag-ignore">ignore for now</span><code>icmp_seq</code> is the ping's number, and <code>ttl</code> comes up in Module 3.</span></li>
<li><span>3</span><span>How long the round trip took, in milliseconds. It's tiny because the container is inside your computer.</span></li>
<li><span>4</span><span><strong>The verdict.</strong> All 3 came back. <code>100% packet loss</code> would mean nothing came back.</span></li>
</ol>
</div>
<div class="col">
<p>That reply came over the <strong>management network</strong>, through h1's <code>eth0</code>. It says nothing about the lab cable, which has no addresses yet. Step 9 shows that your computer <em>can't</em> reach the lab cable at all, and why.</p>
<div class="aside warn">
<strong>Keep this in mind</strong>
<p>Because every node sits on <em>both</em> networks, traffic can succeed over the wrong one and look like everything worked. Step 8 shows how to check which network was used, and step 12 shows it happening.</p>
</div>
</div>

### 2. Step inside h1 {#s2}

<p class="col">To run commands on h1, open a <strong>shell</strong> inside it. A shell is the program that reads what you type and runs it. Your terminal is already running one on your computer.</p>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>docker exec -it clab-lab00-h1 zsh</div>
<dl class="parts">
<dt>docker</dt><dd>The tool that runs containers. containerlab uses it behind the scenes.</dd>
<dt>exec</dt><dd>"Run a program inside a container that's already running."</dd>
<dt>-it</dt><dd>Two options written together. <code>-i</code> keeps the program listening to your keyboard, and <code>-t</code> gives it a proper terminal. You need both for anything you want to type into.</dd>
<dt>clab-lab00-h1</dt><dd>Which container: the name from the step 1 table.</dd>
<dt>zsh</dt><dd>Which program to run: a shell. Now you're typing into h1.</dd>
</dl>
<p class="why"><b>You'll know it worked</b> when your prompt changes to <code>h1 ~</code>. To leave, type <code>exit</code>.</p>
</div>
<div class="cmd-item">
<span class="where">Run this on your computer. If your prompt still says <code>h1 ~</code>, type <code>exit</code> first, or use another terminal window.</span>
<div class="cmd-line"><span class="pr">$ </span>docker exec clab-lab00-h2 ip -br link</div>
<dl class="parts">
<dt>(no -it)</dt><dd>Runs <em>one</em> command inside the container, prints the output, and comes back to your computer. Your prompt never changes. Useful for quick checks on several nodes without opening a shell in each. Use it for commands that finish on their own, like this one. For a command that keeps running and prints as it goes, such as <code>tcpdump</code> in step 11, use <code>-it</code> or a shell inside the node. Without a terminal, its output can arrive late, in one batch (step 11 explains why).</dd>
<dt>ip -br link</dt><dd>The command to run inside h2. It's explained in the next step.</dd>
</dl>
</div>
</div>
<div class="anno">
<div class="cmd">what you'll see if you run it from inside h1 by mistake</div>
<pre><span class="pr">h1 ~ </span>docker exec clab-lab00-h2 ip -br link
<span class="m bad">zsh:1: command not found: docker</span><span class="n">1</span></pre>
<ol class="callouts">
<li><span>1</span><span>Docker is installed on your computer, not inside the lab machines. Any <code>$</code> command has to be typed at your computer's prompt.</span></li>
</ol>
</div>
<div class="aside col">
<strong>Tip: three terminal windows</strong>
<p>Keep one window inside <strong>h1</strong> (<code>h1 ~</code>), one inside <strong>h2</strong> (<code>h2 ~</code>), and one on <strong>your computer</strong> (<code>$</code>) for everything else. Then each command in this guide goes in the window whose prompt matches the one shown, and you never have to <code>exit</code> back and forth.</p>
<p>To set this up, open three terminal windows. In the first, run the h1 command above. In the second, run the same command with h2's name instead:</p>
<div class="cmd-line"><span class="pr">$ </span>docker exec -it clab-lab00-h2 zsh</div>
<p>Its prompt changes to <code>h2 ~</code>. Leave the third window as it is, on your computer.</p>
</div>
<div class="aside col">
<strong>Why docker exec, and not SSH?</strong>
<p><strong>SSH</strong> ("Secure Shell") is the standard way to log in to another machine <em>over a network</em>. It needs an <strong>SSH server</strong> running on the machine you log in to, waiting for logins. h1 and h2 don't run one, so SSH to them is refused:</p>
<div class="cmd-line"><span class="pr">$ </span>ssh root@clab-lab00-h1
ssh: connect to host clab-lab00-h1 port 22: Connection refused</div>
<p><code>docker exec</code> doesn't use the network at all. It asks Docker to start a program inside the container directly. That's why it needs no password, works on any container, and still works when the container's network settings are broken, which will happen in step 12.</p>
<p>Machines you manage over a network do run an SSH server. That includes the network devices you'll meet from Module 3 on, because SSH is how engineers manage real network equipment. On real equipment there's no Docker, so SSH is how you'll reach almost everything: servers and network devices alike.</p>
</div>

<div class="takeaways">
<strong>Takeaways from part 1</strong>
<ul>
<li>Each lab machine is a container, and the topology file names them and says how they're cabled.</li>
<li>Every node is on two networks: the lab cable (your experiments) and the management network (how you reach the nodes).</li>
<li><code>$</code> commands run on your computer, and <code>h1 ~</code> commands run inside h1. <code>docker exec</code> gets you inside.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>The lab is running, and nothing on the lab cable has been set up yet. To stop: <code>containerlab destroy --cleanup</code>. To pick up again later, deploy, then reopen your windows (step 2):</p>
<div class="cmd-line"><span class="pr">$ </span>containerlab deploy</div>
</div>

## Part 2: Look around

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Find a machine's interfaces and check that they're up.</li>
<li>Prove which two interfaces are the two ends of one virtual cable.</li>
<li>Learn what a MAC address is and where you'll see one.</li>
</ul>
</div>

### 3. Interfaces: where a machine plugs into a network {#s3}

<p class="col">An <strong>interface</strong> is a connection point between a machine and a network, like the network port on a laptop. Data only enters or leaves a machine through an interface. A machine can have several, each connected to something different.</p>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip -br link</div>
<dl class="parts">
<dt>ip</dt><dd>Linux's main tool for network settings. Almost every command in this guide starts with it.</dd>
<dt>-br</dt><dd>"Brief": one line per item instead of a long block.</dd>
<dt>link</dt><dd>What to show: the interfaces themselves. (Other things <code>ip</code> can show come later: <code>addr</code>, <code>route</code>, <code>neigh</code>.)</dd>
</dl>
<p class="why"><b>Why:</b> this is the first thing to check on any machine. What interfaces does it have, and are they on?</p>
</div>
</div>
<div class="anno">
<div class="cmd">output on h1</div>
<pre><span class="m ac">lo</span><span class="n">1</span>               UNKNOWN        00:00:00:00:00:00 &lt;LOOPBACK,UP,LOWER_UP&gt;
<span class="m ac">eth0</span><span class="n">2</span>@if41        UP             56:1e:ae:c3:a3:4e &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt;
<span class="m ac">eth1</span><span class="n">3</span>@if45        <span class="m ac">UP</span><span class="n">4</span>             <span class="m l2">aa:c1:ab:6a:fb:98</span><span class="n">5</span> <span class="dim">&lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt;</span><span class="n">6</span></pre>
<ol class="callouts">
<li><span>1</span><span><code>lo</code>, the <strong>loopback</strong>. It's a virtual interface that connects the machine to itself. Anything a machine sends to its own address goes here and never leaves. Every machine has one.</span></li>
<li><span>2</span><span><code>eth0</code> is connected to the management network. Interfaces are usually named by type and number, and "eth" means Ethernet, the most common kind of network connection.</span></li>
<li><span>3</span><span><code>eth1</code> is connected to the lab cable. Ignore the <code>@if45</code> for now. Step 4 explains it.</span></li>
<li><span>4</span><span><code>UP</code> means the interface is switched on and something is connected to it. <code>DOWN</code> means nothing passes through it. <code>lo</code> always shows <code>UNKNOWN</code>, because it has no cable to check. That's normal.</span></li>
<li><span>5</span><span>The interface's <strong>MAC address</strong>, explained in step 5.</span></li>
<li class="ignore"><span>6</span><span><span class="tag-ignore">ignore for now</span>What the interface can do. <code>LOWER_UP</code> means the cable is connected.</span></li>
</ol>
</div>

#### Three words for the same thing

<p class="col">Linux uses three different words for an interface, depending on where you meet it. They all mean the same connection point.</p>
<div class="tbl">
<table>
<thead><tr><th>Word</th><th>Where you'll see it</th><th>Example</th></tr></thead>
<tbody>
<tr><td><strong>interface</strong></td><td>General networking talk, and this guide</td><td>"h1's eth1 interface"</td></tr>
<tr><td><strong>link</strong></td><td>The <code>ip</code> command's name for interfaces when you list them</td><td><code>ip -br link</code> (this step)</td></tr>
<tr><td><strong>dev</strong>, short for "device"</td><td>Inside <code>ip</code> commands and their output, to say <em>which</em> interface. Linux calls each network interface a network device, the same way a disk or keyboard is a device.</td><td><code>ip addr add … dev eth1</code> (step 7), <code>… dev eth1</code> in routes (step 8)</td></tr>
</tbody>
</table>
</div>

### 4. The cable: veth pairs {#s4}

<p class="col">In a real network, a physical cable joins an interface on one machine to an interface on another. Your lab has no physical cables, so containerlab creates virtual ones. A <strong>veth pair</strong> ("virtual Ethernet pair") is two interfaces created together and permanently joined: whatever goes into one comes out of the other. containerlab puts one end inside h1 and the other inside h2, and names both ends <code>eth1</code>.</p>
<figure>
<div class="fig-box">
<svg viewBox="0 0 760 210" role="img" aria-label="A veth pair: interface 44 in h1 and interface 45 in h2 are two ends of one virtual cable. Each end records the other's number.">
<defs>
<marker id="arrowA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-accent"/></marker>
</defs>
<rect x="30" y="30" width="250" height="120" rx="10" class="box"/>
<text x="50" y="58" class="lbl-b">inside h1</text>
<rect x="160" y="78" width="120" height="44" rx="6" class="port"/>
<text x="220" y="97" text-anchor="middle" class="lbl-b mono">#44 eth1</text>
<text x="220" y="114" text-anchor="middle" class="lbl-sm mono">@if45</text>
<rect x="480" y="30" width="250" height="120" rx="10" class="box"/>
<text x="710" y="58" text-anchor="end" class="lbl-b">inside h2</text>
<rect x="480" y="78" width="120" height="44" rx="6" class="port"/>
<text x="540" y="97" text-anchor="middle" class="lbl-b mono">#45 eth1</text>
<text x="540" y="114" text-anchor="middle" class="lbl-sm mono">@if44</text>
<line x1="290" y1="90" x2="470" y2="90" class="cable" stroke-width="3" marker-end="url(#arrowA)"/>
<line x1="470" y1="110" x2="290" y2="110" class="cable" stroke-width="3" marker-end="url(#arrowA)"/>
<text x="380" y="80" text-anchor="middle" class="lbl-sm">in one end…</text>
<text x="380" y="132" text-anchor="middle" class="lbl-sm">…out the other</text>
<text x="220" y="180" text-anchor="middle" class="lbl">"I'm #44. My other end is #45."</text>
<text x="540" y="180" text-anchor="middle" class="lbl">"I'm #45. My other end is #44."</text>
</svg>
</div>
<figcaption>Linux gives every interface a number. Each end of a veth pair records its partner's number after <code>@if</code>. The two ends point at each other, which is how you can tell they form one cable.</figcaption>
</figure>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip -d link show eth1</div>
<dl class="parts">
<dt>-d</dt><dd>"Details": print everything Linux knows about the interface.</dd>
<dt>link show eth1</dt><dd>Show the interfaces, but only <code>eth1</code>.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>docker exec clab-lab00-h2 ip -d link show eth1</div>
<dl class="parts">
<dt>docker exec clab-lab00-h2</dt><dd>The same command, run inside h2 from your computer (step 2).</dd>
</dl>
<p class="why"><b>Why:</b> to prove the two <code>eth1</code>s are the same cable, you need the numbers from <em>both</em> ends.</p>
</div>
</div>
<div class="anno">
<div class="cmd">output on h1 (only the first line matters here)</div>
<pre><span class="m ac">44</span><span class="n">1</span>: eth1<span class="m ac">@if45</span><span class="n">2</span>: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; <span class="dim">mtu 9500 qdisc noqueue state UP mode DEFAULT group default</span><span class="n">4</span>
    <span class="dim">link/ether aa:c1:ab:6a:fb:98 brd ff:ff:ff:ff:ff:ff link-netnsid 1 promiscuity 0 ...</span>
    <span class="m ac">veth</span><span class="n">3</span> <span class="dim">addrgenmode eui64 numtxqueues 32 numrxqueues 32 gso_max_size 65536 ...</span></pre>
<ol class="callouts">
<li><span>1</span><span><strong>This interface's own number</strong>: 44, at the very start of the line.</span></li>
<li><span>2</span><span><strong>The number of the other end</strong>: 45, in a different container.</span></li>
<li><span>3</span><span><code>veth</code> says it's one end of a veth pair. It doesn't say <em>which</em> pair. The numbers do.</span></li>
<li class="ignore"><span>4</span><span><span class="tag-ignore">ignore for now</span>Everything dimmed is performance and kernel settings.</span></li>
</ol>
</div>
<details class="predict"><summary>h1's eth1 is number 44, and its other end is number 45. Run the same command on h2: what number will its eth1 line start with, and what will it say after <code>@if</code>?</summary>
<p><strong><code>45:</code> and <code>@if44</code>.</strong> h2's end <em>is</em> interface 45, and it points back at h1's 44. Each end records the other, which is how you know they're one cable. (Your own numbers will be different, but they'll point at each other in the same way.)</p>
</details>
<div class="aside swe col">
<strong>Software analogy</strong>
<p>A veth pair works like a Unix pipe or <code>socketpair()</code> with one end handed to each of two processes. The two ends are separate objects, but bytes written into one come out of the other.</p>
</div>

### 5. MAC addresses: names on the cable {#s5}

<div class="col">
<p>A <strong>MAC address</strong> is the hardware name of one interface, for example <span class="chip l2">aa:c1:ab:6a:fb:98</span>. It's six bytes, written as pairs of hex digits. A real network card gets its MAC from the factory. containerlab makes them up.</p>
<p>Data travels on a cable in chunks called <strong>frames</strong>. Every frame starts with two MAC addresses: <em>who it's for</em> and <em>who sent it</em>. The interface whose MAC matches the "for" address picks the frame up.</p>
<p>MAC addresses only work <strong>locally</strong>, between interfaces on the same cable. They're not how you name a machine you want to reach. Programs use IP addresses for that, covered in the next step.</p>
<p>One special MAC address means "everyone on this cable": <span class="chip l2">ff:ff:ff:ff:ff:ff</span>, the <strong>broadcast</strong> address. It appears in step 10.</p>
</div>
<div class="tbl">
<table>
<thead><tr><th>Where a MAC appears</th><th>What it is</th></tr></thead>
<tbody>
<tr><td>Third column of <code>ip -br link</code></td><td>This interface's MAC</td></tr>
<tr><td><code>link/ether aa:c1:…</code> in <code>ip -d link</code></td><td>The same thing, in the long format</td></tr>
<tr><td><code>brd ff:ff:ff:ff:ff:ff</code></td><td>The broadcast address</td></tr>
</tbody>
</table>
</div>

<div class="takeaways">
<strong>Takeaways from part 2</strong>
<ul>
<li>An interface is where a machine plugs into a network: <code>lo</code> (itself), <code>eth0</code> (management), <code>eth1</code> (the lab cable).</li>
<li>A veth pair is a virtual cable. Each end records the other's interface number after <code>@if</code>.</li>
<li>Every interface has a MAC address, and every frame carries a "to" and a "from" MAC. <code>ff:ff:ff:ff:ff:ff</code> means everyone.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>The lab is running, and nothing on the lab cable has been set up yet. To stop: <code>containerlab destroy --cleanup</code>. Nothing has changed since the last checkpoint. To pick up again later, deploy, then reopen your windows (step 2):</p>
<div class="cmd-line"><span class="pr">$ </span>containerlab deploy</div>
</div>

## Part 3: Connect h1 and h2

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>Understand what an IP address and a prefix like <code>/24</code> mean.</li>
<li>Give both hosts addresses, read the routing table, and ping across the cable.</li>
<li>Prove which network a ping actually used.</li>
</ul>
</div>

### 6. How IP addresses work {#s6}

<p class="col">This step is reading only, with no commands. It's the most important idea in the guide, so take it slowly.</p>

#### What an IP address is

<div class="col">
<p>An <strong>IP address</strong> is the name programs use to say which machine they want. <code>ping 192.168.0.2</code> means "send to whoever is 192.168.0.2." Unlike a MAC address, an IP address is something <em>you</em> give an interface.</p>
<p>It's four numbers from 0 to 255 separated by dots. Each number takes 8 bits, so the whole address is 32 bits.</p>
</div>

#### The postal-address idea

<div class="col">
<p>Think of a postal address like <em>"1 Elm Street."</em> It has two parts:</p>
<ul class="bul">
<li>a <strong>street name</strong> ("Elm Street"), which everyone on that street shares, and</li>
<li>a <strong>house number</strong> ("1"), which belongs to one house only.</li>
</ul>
<p>An IP address has the same two parts. The first part names the <strong>network</strong> (the street). The rest names one <strong>host</strong>, meaning one interface, on that network (the house). Machines on the same street can deliver to each other directly. To reach a different street, a machine needs outside help: a router, which you'll meet in Module 3.</p>
<p>The catch: from the address alone, you can't tell where the street ends and the house number begins. That's what the number after the slash is for.</p>
</div>
<div class="aside limit col">
<strong>Where this comparison breaks</strong>
<p>A real street is a place, and a house can only be on one street. An IP "street" is just a range of numbers. Any interface can claim any house on any street, and nothing checks. That's how two machines can end up claiming the same house, or a machine can claim a house on a street it isn't even connected to. Step 12 shows both.</p>
</div>
<div class="addr-anatomy" aria-label="192.168.0.1/24 broken into network part 192.168.0, host part 1, and prefix length 24">
<div class="addr-part net"><span class="big">192.168.0</span><span class="small">network part, the first 24 bits<br>= the street</span></div>
<div class="addr-part host"><span class="big">.1</span><span class="small">host part, the last 8 bits<br>= the house number</span></div>
<div class="addr-part prefix"><span class="big">/24</span><span class="small">the <strong>prefix length</strong>:<br>how many bits are street</span></div>
</div>
<div class="col">
<p><code>/24</code> means "the first 24 bits are the street." 24 bits is exactly the first three numbers, so the street is <code>192.168.0</code> and the house number is the last number. <code>/24</code> is the most common size, and the one you'll use to set up this lab correctly. (Step 12E shows what goes wrong with a different size.)</p>
</div>

#### One street, 256 houses

<figure>
<div class="fig-box">
<svg viewBox="0 0 760 210" role="img" aria-label="The street 192.168.0.0/24 drawn as a row of 256 houses: .0 and .255 are reserved, h1 is house .1, h2 is house .2, the rest are free.">
<rect x="20" y="70" width="720" height="70" rx="8" class="street"/>
<text x="30" y="60" class="lbl-b t-l3">The street 192.168.0.0/24: every address from 192.168.0.0 to 192.168.0.255</text>
<rect x="35" y="85" width="62" height="40" rx="5" class="house-res"/><text x="66" y="104" text-anchor="middle" class="lbl-b mono">.0</text><text x="66" y="119" text-anchor="middle" class="lbl-sm">reserved</text>
<rect x="107" y="85" width="62" height="40" rx="5" class="house-used"/><text x="138" y="104" text-anchor="middle" class="lbl-b mono">.1</text><text x="138" y="119" text-anchor="middle" class="lbl-sm">h1</text>
<rect x="179" y="85" width="62" height="40" rx="5" class="house-used"/><text x="210" y="104" text-anchor="middle" class="lbl-b mono">.2</text><text x="210" y="119" text-anchor="middle" class="lbl-sm">h2</text>
<rect x="251" y="85" width="62" height="40" rx="5" class="house"/><text x="282" y="104" text-anchor="middle" class="lbl-b mono">.3</text><text x="282" y="119" text-anchor="middle" class="lbl-sm">free</text>
<rect x="323" y="85" width="62" height="40" rx="5" class="house"/><text x="354" y="104" text-anchor="middle" class="lbl-b mono">.4</text><text x="354" y="119" text-anchor="middle" class="lbl-sm">free</text>
<text x="460" y="110" text-anchor="middle" class="lbl-b t-l3">· · · 248 more free · · ·</text>
<rect x="555" y="85" width="62" height="40" rx="5" class="house"/><text x="586" y="104" text-anchor="middle" class="lbl-b mono">.254</text><text x="586" y="119" text-anchor="middle" class="lbl-sm">free</text>
<rect x="627" y="85" width="98" height="40" rx="5" class="house-res"/><text x="676" y="104" text-anchor="middle" class="lbl-b mono">.255</text><text x="676" y="119" text-anchor="middle" class="lbl-sm">reserved</text>
<text x="66" y="165" text-anchor="middle" class="lbl-sm">the street's own name</text>
<text x="174" y="165" text-anchor="middle" class="lbl-sm">each machine owns exactly one house</text>
<text x="676" y="165" text-anchor="middle" class="lbl-sm">"everyone on the street"</text>
<text x="380" y="195" text-anchor="middle" class="lbl">Usable house numbers: .1 to .254</text>
</svg>
</div>
<figcaption>With 8 bits left over, a <code>/24</code> street has 256 numbers. The first (<code>.0</code>) names the street itself. The last (<code>.255</code>) means "everyone on this street," the IP version of the broadcast MAC from step 5. Neither one should be given to a machine.</figcaption>
</figure>
<div class="aside myth col">
<strong>Myth: "/24 means 24 machines"</strong>
<p>It's a count of <em>bits</em>, not machines: the first 24 bits of the address name the street. That leaves 8 bits for house numbers, so a <code>/24</code> street has 256 numbers and room for 254 machines.</p>
</div>
<div class="aside rule col">
<strong>The part that feels strange at first</strong>
<p>In step 7 you'll run <code>ip addr add 192.168.0.1/24 dev eth1</code>. It looks like you're putting the whole street, <em>192.168.0.0 to 192.168.0.255</em>, onto h1's interface <em>and also</em> giving h1 one address inside that street. Both at once seems contradictory.</p>
<p>It isn't, because you're not giving h1 the street. You're giving it <strong>one house</strong>, <code>.1</code>, and telling it <strong>how long its street is</strong>, <code>/24</code>. It's like saying "I live at 1 Elm Street, and Elm Street has 256 houses." You don't own Elm Street. Knowing its length tells you who your neighbors are.</p>
<p>Linux uses that to decide who it can reach directly: anyone with an address on 192.168.0.x is a neighbor, reachable straight down eth1. Step 8 shows Linux writing that down.</p>
</div>
<div class="aside rule col">
<strong>The rule for two machines to talk directly</strong>
<ol class="bul">
<li>The <strong>same street</strong>: the same network part <em>and</em> the same prefix length.</li>
<li><strong>Different house numbers.</strong></li>
<li>The address goes on the interface that's <strong>actually connected</strong> to the other machine.</li>
</ol>
<p>Step 12 breaks each part of this rule on purpose, so you can see what each mistake looks like.</p>
</div>

#### Which addresses you're allowed to pick

<div class="col">
<p>Most IP addresses are <strong>public</strong>. Each one belongs to some organization on the internet. If you put one in your lab, your lab machine would believe it's that organization's server. It wouldn't break the internet, but it would be confusing.</p>
<p>A standard called <strong>RFC 1918</strong> sets aside three ranges as <strong>private</strong>. They never appear on the public internet, so anyone may use them inside their own network: homes, offices, labs.</p>
</div>
<div class="tbl">
<table>
<thead><tr><th>Private range</th><th>Means</th><th>Where you'll see it</th></tr></thead>
<tbody>
<tr><td><code>10.0.0.0/8</code></td><td>every address starting <code>10.</code></td><td>Company networks, clouds</td></tr>
<tr><td><code>172.16.0.0/12</code></td><td><code>172.16.</code> through <code>172.31.</code></td><td>Docker. Your management network, 172.20.20.x, is in here.</td></tr>
<tr><td><code>192.168.0.0/16</code></td><td>every address starting <code>192.168.</code></td><td>Home routers, and this lab</td></tr>
</tbody>
</table>
</div>
<div class="col">
<p><strong>Why this lab uses 192.168.0.0/24:</strong> it's private, short enough to read easily, and clearly different from the management network (172.20.20.x), so you can tell the two networks apart at a glance.</p>
<div class="aside warn">
<strong>Check your own computer once</strong>
<p>In a terminal on your computer, run <code>ip -br addr</code> and find your Wi-Fi or Ethernet interface (often called <code>wlo1</code>, <code>wlan0</code> or <code>enp…</code>). Its address is your <strong>home network</strong>, usually 192.168.0.x, 192.168.1.x or 10.x.x.x. Don't use your home street in a lab. When a lab is set up wrong, its traffic can escape through your computer onto your home network (steps 9 and 12B show how), and if the lab uses your home street, a real device in your house might answer. <strong>If your home uses 192.168.0.x</strong>, replace <code>192.168.0</code> with <code>10.20.0</code> in every command from step 7 on (so h1 is <code>10.20.0.1/24</code> and h2 is <code>10.20.0.2/24</code>). Everything else works the same. The two interactive tools still show 192.168.0.x, so read them with your street in mind.</p>
</div>
</div>

### 7. Give h1 an address {#s7}

<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip -br addr</div>
<dl class="parts">
<dt>addr</dt><dd>What to show: IP addresses. (Step 3 used <code>link</code> to show interfaces.)</dd>
</dl>
<p class="why"><b>Why:</b> look before you change anything, so you can see the difference afterward.</p>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1</div>
<dl class="parts">
<dt>ip addr add</dt><dd>"Add an IP address."</dd>
<dt>192.168.0.1/24</dt><dd>The address (house <code>.1</code>) and its prefix length (the street is <code>192.168.0</code>). Leave out the <code>/24</code> and Linux assumes <code>/32</code>, a street of one house, which is a classic mistake (step 12E).</dd>
<dt>dev eth1</dt><dd>"On the interface eth1," the one connected to the lab cable. <code>dev</code> ("device") is Linux's word for an interface (step 3). It's a label: it tells <code>ip</code> that the next word is an interface name. It's required, because every address has to belong to some interface. Put the address on the wrong interface and you get step 12D.</dd>
</dl>
</div>
</div>
<div class="anno">
<div class="cmd">on h1, <b>before</b>: <code>ip -br addr</code></div>
<pre>lo               UNKNOWN        127.0.0.1/8 <span class="dim">::1/128</span>
eth0@if41        UP             172.20.20.2/24 <span class="dim">3fff:172:20:20::3/64 fe80::541e:aeff:fec3:a34e/64</span>
eth1@if45        UP             <span class="dim">fe80::a8c1:abff:fe6a:fb98/64</span><span class="n">1</span></pre>
<ol class="callouts">
<li class="ignore"><span>1</span><span><span class="tag-ignore">ignore for now</span>The long addresses with colons are <em>IPv6</em>, a newer address format. Linux creates a <code>fe80::</code> one on every interface by itself. The thing to notice is that <code>eth1</code> has no 192.168 address yet.</span></li>
</ol>
</div>
<div class="anno">
<div class="cmd">what you'll see if you leave out <b>dev</b> (nothing is changed)</div>
<pre><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 eth1
<span class="m bad">Error: either "local" is duplicate, or "eth1" is garbage.</span><span class="n">1</span>
<span></span>
<span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24
<span class="m bad">Not enough information: "dev" argument is required.</span><span class="n">2</span></pre>
<ol class="callouts">
<li><span>1</span><span>Without <code>dev</code>, <code>ip</code> doesn't know what the word <code>eth1</code> is supposed to be, so it calls it "garbage." This confusing message almost always means a missing <code>dev</code>.</span></li>
<li><span>2</span><span>Leave out the interface entirely and <code>ip</code> says so directly.</span></li>
</ol>
</div>
<div class="anno">
<div class="cmd">on h1, <b>after</b> <code>ip addr add 192.168.0.1/24 dev eth1</code>: <code>ip -br addr show eth1</code></div>
<pre>eth1@if45        UP             <span class="m l3">192.168.0.1/24</span><span class="n">1</span> <span class="dim">fe80::a8c1:abff:fe6a:fb98/64</span></pre>
<ol class="callouts">
<li><span>1</span><span>h1 is now house <code>.1</code> on street <code>192.168.0</code>, on eth1. (<code>show eth1</code> limits the output to that interface.)</span></li>
</ol>
</div>

### 8. The routing table: which way out? {#s8}

<div class="col">
<p>Whenever h1 sends something, it has to choose an interface: <code>lo</code>, <code>eth0</code> or <code>eth1</code>. It decides using its <strong>routing table</strong>, a list of rules of the form "addresses on <em>this</em> street go out <em>that</em> interface." Each rule is called a <strong>route</strong>.</p>
</div>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip route</div>
<dl class="parts">
<dt>route</dt><dd>What to show: the routing table.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip route get 192.168.0.2</div>
<dl class="parts">
<dt>route get &lt;address&gt;</dt><dd>"If I sent something to this address, which route would you use?" Nothing is actually sent.</dd>
</dl>
<p class="why"><b>Why:</b> this is how you check <em>which network</em> traffic will use, before or after a ping. Use it every time.</p>
</div>
</div>
<details class="predict"><summary>In step 7 you only added an address. Will h1's routing table look any different from the "before" output in step 7?</summary>
<p><strong>Yes: there's a new third line</strong>, for the street 192.168.0.0/24, out of eth1. You didn't type a route command. Linux added it when you added the address, and the notes below explain why.</p>
</details>
<div class="anno">
<div class="cmd">on h1, after step 7: <b>ip route</b></div>
<pre><span class="m ac">default</span><span class="n">1</span> via 172.20.20.1 dev eth0
172.20.20.0/24 dev eth0 proto kernel scope link src 172.20.20.2<span class="n">2</span>
<span class="m l3">192.168.0.0/24</span><span class="n">3</span> <span class="m ac">dev eth1</span><span class="n">4</span> <span class="m ac">proto kernel</span><span class="n">5</span> <span class="dim">scope link</span><span class="n">6</span> src 192.168.0.1<span class="n">7</span></pre>
<ol class="callouts">
<li><span>1</span><span><strong>The fallback route.</strong> "Anything no other line matches goes out eth0 to 172.20.20.1 (your computer)." <code>via</code> means "hand it to this machine, which passes it on." So h1 doesn't need to know where those addresses are. It just gives them to your computer.</span></li>
<li><span>2</span><span>The management street. It was there from the start.</span></li>
<li><span>3</span><span><strong>New, and you didn't type it.</strong> The lab street: everything from 192.168.0.0 to 192.168.0.255.</span></li>
<li><span>4</span><span>The interface for that street: eth1, the lab cable.</span></li>
<li><span>5</span><span><strong>Who added it.</strong> <code>proto kernel</code> means Linux added it automatically. When you said "h1 is .1 on a /24 street, on eth1," Linux concluded "everyone on 192.168.0.x is reachable out of eth1" and wrote it down here. This is the "neighbors" idea from step 6.</span></li>
<li class="ignore"><span>6</span><span><span class="tag-ignore">ignore for now</span><code>scope link</code>: the destination is directly on this cable, with no router in between.</span></li>
<li><span>7</span><span>The address h1 puts as "from" on anything it sends this way.</span></li>
</ol>
</div>
<div class="col">
<p><strong>How h1 picks a route:</strong> it compares the destination with every line and picks the <em>most specific</em> one that matches, meaning the one with the longest prefix. <code>default</code> counts as prefix length 0: it matches everything, so it only wins when nothing else does.</p>
<p><strong>Your own addresses are a special case.</strong> Linux also keeps a hidden list of the machine's own addresses. Anything sent to one of them is delivered inside the machine through <code>lo</code> and never touches a cable. <code>ip route get</code> reports this as <code>local … dev lo</code>.</p>
</div>
<RouteTool />

#### One interface, several addresses

<p class="col">An interface can hold more than one IP address. <code>eth1</code> already does, since the <code>fe80::</code> IPv6 address sits next to the one you added. Each <code>ip addr add</code> (step 7) adds to what's there rather than replacing it. Here's h1 with a second IPv4 address on a different street. <strong>You don't need to run this.</strong> If you do, remove the extra address afterward with <code>ip addr del 10.30.0.1/24 dev eth1</code>.</p>
<div class="anno">
<div class="cmd">on h1, after also running <code>ip addr add 10.30.0.1/24 dev eth1</code></div>
<pre><span class="pr">h1 ~ </span>ip -br addr show eth1
eth1@if45        UP             <span class="m l3">192.168.0.1/24 10.30.0.1/24</span><span class="n">1</span> <span class="dim">fe80::a8c1:abff:fe6a:fb98/64</span>
<span></span>
<span class="pr">h1 ~ </span>ip route
<span class="dim">default via 172.20.20.1 dev eth0
172.20.20.0/24 dev eth0 proto kernel scope link src 172.20.20.2</span>
<span class="m l3">10.30.0.0/24</span> dev eth1 proto kernel scope link src 10.30.0.1<span class="n">2</span>
<span class="m l3">192.168.0.0/24</span> dev eth1 proto kernel scope link src 192.168.0.1</pre>
<ol class="callouts">
<li><span>1</span><span>Two IPv4 addresses on one interface. h1 is now house .1 on <em>two</em> streets, both reached through the same cable.</span></li>
<li><span>2</span><span>Each address brings its own automatic route, just like the one explained above. Both streets go out <code>eth1</code>.</span></li>
</ol>
</div>
<div class="col">
<p>The interface still has <strong>one MAC address</strong>, so all its IP addresses share it. Real uses include moving a machine to a new address without downtime (add the new address, switch over, then remove the old one), and one server answering on several addresses.</p>
<p>Two more things to know:</p>
<ul class="bul">
<li>If you add two addresses on the <strong>same</strong> street, the first becomes the <em>primary</em> and the second a <em>secondary</em>. By default, deleting the primary deletes the secondary too.</li>
<li>Two addresses are often a <strong>mistake</strong> rather than a choice. If <code>ip -br addr</code> shows an address you don't expect, it usually came from an earlier <code>ip addr add</code>. Step 12 shows what that can cause.</li>
</ul>
</div>

### 9. Give h2 an address, then ping {#s9}

<p class="col">h2 needs a different house on the same street. That's <code>.2</code>, with the same <code>/24</code>, on its lab interface.</p>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<span class="where">Skip this if you already have a window whose prompt says <code>h2 ~</code></span>
<div class="cmd-line"><span class="pr">$ </span>docker exec -it clab-lab00-h2 zsh</div>
<dl class="parts">
<dt>clab-lab00-h2</dt><dd>The same command you used to get into h1 in step 2, with h2's container name. Run it in a window that's on your computer.</dd>
</dl>
<p class="why"><b>You'll know it worked</b> when the prompt changes to <code>h2 ~</code>. Every <code>h2 ~</code> command from here on goes in this window.</p>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h2 ~ </span>ip addr add 192.168.0.2/24 dev eth1</div>
<dl class="parts">
<dt>192.168.0.2/24</dt><dd>Same street, <em>different house</em>. Compare it with h1's command in step 7: only the last number differs.</dd>
</dl>
<p class="why"><b>Check:</b> <code>ip route</code> on h2 now has its own <code>192.168.0.0/24 dev eth1 … src 192.168.0.2</code> line.</p>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ping -c 3 192.168.0.2</div>
<dl class="parts">
<dt>ping -c 3</dt><dd>The same command as in step 1: send 3 pings, then stop. This time it runs inside h1.</dd>
<dt>192.168.0.2</dt><dd><strong>h2's</strong> address. Ping the <em>other</em> machine, not yourself (step 12A shows why).</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip route get 192.168.0.2</div>
<p class="why"><b>Why:</b> a successful ping only proves <em>something</em> answered. This proves the ping went out <code>eth1</code>, across the lab cable.</p>
</div>
</div>
<div class="anno">
<div class="cmd">on h1: <b>ping -c 3 192.168.0.2</b></div>
<pre>PING 192.168.0.2 (192.168.0.2) 56(84) bytes of data.
64 bytes from <span class="m l3">192.168.0.2</span><span class="n">1</span>: <span class="dim">icmp_seq=1 ttl=64</span><span class="n">2</span> time=0.040 ms<span class="n">3</span>
64 bytes from 192.168.0.2: <span class="dim">icmp_seq=2 ttl=64</span> time=0.048 ms
64 bytes from 192.168.0.2: <span class="dim">icmp_seq=3 ttl=64</span> time=0.033 ms
<span></span>
--- 192.168.0.2 ping statistics ---
3 packets transmitted, <span class="m ok">3 received, 0% packet loss</span><span class="n">4</span>, time 2063ms</pre>
<ol class="callouts">
<li><span>1</span><span>This time the reply came from h2, at its lab address.</span></li>
<li class="ignore"><span>2</span><span><span class="tag-ignore">ignore for now</span>Same as in step 1.</span></li>
<li><span>3</span><span>The round-trip time.</span></li>
<li><span>4</span><span><strong>The verdict.</strong> All 3 came back.</span></li>
</ol>
</div>
<div class="anno">
<div class="cmd">on h1: <b>ip route get 192.168.0.2</b></div>
<pre>192.168.0.2 <span class="m ok">dev eth1</span><span class="n">1</span> src 192.168.0.1 <span class="dim">uid 0</span></pre>
<ol class="callouts">
<li><span>1</span><span><code>dev eth1</code>: it used the lab cable. Done, and properly proven.</span></li>
</ol>
</div>
<div class="aside myth col">
<strong>Myth: "If the ping works, the network works the way I think"</strong>
<p>A successful ping only proves that <em>something</em> answered. It could have been the machine itself (step 12A), or the right machine reached over the wrong network (step 12D). <code>ip route get</code> is what proves the path.</p>
</div>

#### Try it: can your computer reach the lab cable?

<p class="col">In step 1, your computer pinged h1's <em>management</em> address. Now h1 also has a <em>lab</em> address, 192.168.0.1. Try pinging that from your own terminal.</p>
<div class="cmds">
<div class="title">Commands in this step (continued)</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>ping -c 2 -W 1 192.168.0.1</div>
<dl class="parts">
<dt>-W 1</dt><dd>"Wait": give up on each reply after 1 second, so a failing ping doesn't keep you waiting.</dd>
<dt>192.168.0.1</dt><dd>h1's lab address.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">$ </span>ip route get 192.168.0.1</div>
<p class="why"><b>Why:</b> your computer has a routing table too, and works exactly like h1's in step 8. This asks it which way it would send the ping.</p>
</div>
</div>
<details class="predict"><summary>Your computer reached h1's management address in step 1. Will it reach h1's lab address, 192.168.0.1?</summary>
<p><strong>No.</strong> Your computer is connected to the management network, but not to the lab cable. Only h1 and h2 are plugged into that.</p>
</details>
<div class="anno">
<div class="cmd">output on your computer</div>
<pre><span class="pr">$ </span>ping -c 2 -W 1 192.168.0.1
2 packets transmitted, <span class="m bad">0 received, 100% packet loss</span>
<span></span>
<span class="pr">$ </span>ip route get 192.168.0.1
192.168.0.1 <span class="m bad">via &lt;your home router&gt; dev wlo1</span><span class="n">1</span> src &lt;your computer's home address&gt;</pre>
<ol class="callouts">
<li><span>1</span><span>Your computer would send it out <code>wlo1</code>, its Wi-Fi interface (the name varies: <code>wlan0</code>, or <code>enp…</code> for a wired connection), to your home router. The angle-bracket parts are your own home addresses, left out here.</span></li>
</ol>
</div>
<div class="col">
<p><strong>Why it fails:</strong> the lab cable only connects h1 and h2. Your computer isn't plugged into it, so it has no route for 192.168.0.x. It uses its default route instead, out to your home router, which has never heard of your lab and drops the ping. This is the same thing that happens to h1 in step 12B.</p>
<div class="aside myth col">
<strong>Myth: "My computer is on the lab network, because the lab runs on my computer"</strong>
<p>The lab's containers run <em>inside</em> your computer, but that doesn't plug your computer into their cable. Your computer reaches the nodes only through the management network.</p>
</div>
<div class="aside warn">
<strong>If you get a reply</strong>
<p>If your home network uses 192.168.0.x (step 6 showed how to check), a device in your house may answer this ping. That reply isn't from h1. It's exactly the confusion step 6 warned about. Use a different street for the lab, such as 10.10.0.0/24.</p>
</div>
</div>

<div class="takeaways">
<strong>Takeaways from part 3</strong>
<ul>
<li>An IP address names one house (<code>.1</code>), and the prefix (<code>/24</code>) says how long its street is. Neither machine owns the street.</li>
<li>Two machines can talk directly if they're on the same street, with different house numbers, on the interface that's actually connected.</li>
<li>Adding an address creates a route automatically. <code>ip route get</code> shows which way traffic will really go.</li>
</ul>
</div>

<div class="checkpoint">
<strong>Checkpoint: a good place to take a break</strong>
<p>h1 and h2 now have addresses on the lab cable. Those live only in memory: if you destroy the lab, they're gone. To pick up again later, deploy, reopen your windows, and add them back, one in each window:</p>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1</div>
<div class="cmd-line"><span class="pr">h2 ~ </span>ip addr add 192.168.0.2/24 dev eth1</div>
</div>

## Part 4: See it happen, then break it

<div class="part-goals">
<strong>In this part</strong>
<ul>
<li>See how a machine finds another's MAC address (ARP).</li>
<li>Watch a ping cross the cable, frame by frame.</li>
<li>Break the setup five ways, and learn to recognize each from its symptoms.</li>
</ul>
</div>

### 10. ARP: from IP address to MAC address {#s10}

<div class="col">
<p>There's a gap in what you've seen so far. You told h1 to reach an <span class="chip l3">IP address</span>. The routing table said "out eth1." But a frame on the cable needs a destination <span class="chip l2">MAC address</span> (step 5), and h1 was never told h2's MAC.</p>
<p><strong>ARP</strong> (Address Resolution Protocol) fills that gap. Before the first ping, h1 sent a frame to the broadcast MAC (everyone on the cable) asking: <em>"Who has 192.168.0.2? Tell 192.168.0.1."</em> h2 recognized its own address and answered with its MAC. h1 saved the answer in its <strong>neighbor table</strong>, so it doesn't have to ask again before every message.</p>
</div>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh show dev eth1</div>
<dl class="parts">
<dt>neigh</dt><dd>What to show: the neighbor table, meaning the IP-to-MAC answers this machine has learned.</dd>
<dt>show dev eth1</dt><dd>Only neighbors learned on eth1. Without this you'd also see management-network entries.</dd>
</dl>
</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh flush dev eth1</div>
<dl class="parts">
<dt>flush</dt><dd>"Forget everything learned on eth1." This doesn't break anything. The next time h1 sends something to h2, it notices the MAC is missing and asks with ARP again, automatically. The try-it below shows this, and step 11 uses it to make ARP happen on purpose.</dd>
</dl>
</div>
</div>
<div class="anno">
<div class="cmd">on h1, after the ping: <b>ip neigh show dev eth1</b> (if more than a few seconds have passed, you'll see <code>STALE</code> instead of <code>REACHABLE</code>; both are fine, see note 3)</div>
<pre><span class="m l3">192.168.0.2</span><span class="n">1</span> lladdr <span class="m l2">aa:c1:ab:62:bf:99</span><span class="n">2</span> <span class="m ac">REACHABLE</span><span class="n">3</span></pre>
<ol class="callouts">
<li><span>1</span><span>The neighbor's IP address.</span></li>
<li><span>2</span><span>The MAC h1 learned for it (<code>lladdr</code> = "link-layer address," another name for MAC). It matches the MAC in h2's own <code>ip -br link</code>. That's proof h1 and h2 talked.</span></li>
<li><span>3</span><span>How fresh the entry is. <code>REACHABLE</code> = confirmed recently. Later it becomes <code>STALE</code>, meaning "re-check before relying on it." <code>INCOMPLETE</code> means "I've asked, and I'm still waiting for an answer." (Lab 01 shows it giving up.)</span></li>
</ol>
</div>
<div class="aside swe col">
<strong>Software analogy</strong>
<p>ARP is like DNS for one cable: a lookup from a logical name (IP) to a physical one (MAC), with a cache that expires. The difference is that there's no server. You shout the question and the owner answers.</p>
</div>
<div class="aside limit col">
<strong>Where this comparison breaks</strong>
<p>DNS works across the whole internet. ARP only reaches machines on the same cable, because the question goes to the broadcast address, which never leaves it. To reach a machine on another street, h1 needs a router in between. That's Module 3.</p>
</div>

#### Try it: forget, then relearn

<p class="col">Watch h1 forget h2's MAC and then learn it again on its own. Run these four commands in your h1 window, one at a time.</p>
<div class="anno">
<div class="cmd">in your h1 window</div>
<pre><span class="pr">h1 ~ </span>ip neigh show dev eth1
192.168.0.2 lladdr aa:c1:ab:62:bf:99 STALE<span class="n">1</span>
<span></span>
<span class="pr">h1 ~ </span>ip neigh flush dev eth1
<span class="pr">h1 ~ </span>ip neigh show dev eth1
<span class="pr">h1 ~ </span><span class="n">2</span>
<span></span>
<span class="pr">h1 ~ </span>ping -c 1 192.168.0.2
64 bytes from 192.168.0.2: <span class="dim">icmp_seq=1 ttl=64</span> time=0.058 ms<span class="n">3</span>
<span></span>
<span class="pr">h1 ~ </span>ip neigh show dev eth1
192.168.0.2 lladdr aa:c1:ab:62:bf:99 <span class="m ok">REACHABLE</span><span class="n">4</span></pre>
<ol class="callouts">
<li><span>1</span><span>Before: h1 remembers h2's MAC. (It says <code>STALE</code> or <code>REACHABLE</code> depending on how long ago the last ping was.)</span></li>
<li><span>2</span><span>After the flush, the command prints <strong>nothing at all</strong>, and you get the prompt straight back. An empty answer means "I know no neighbors on eth1." It isn't an error. Linux commands usually print nothing when there's nothing to show.</span></li>
<li><span>3</span><span>The ping still works. Before sending it, h1 saw it had no MAC for 192.168.0.2, sent the ARP question to everyone, and got h2's answer, all in a fraction of a millisecond.</span></li>
<li><span>4</span><span>The entry is back, freshly confirmed. Same MAC as before, because h2's interface didn't change.</span></li>
</ol>
</div>
<div class="aside swe col">
<strong>Software analogy</strong>
<p>Flushing is like clearing a cache. Nothing is lost, because the real answer still lives at the source (h2). The next lookup is a miss, so it goes back to the source, and the cache fills up again.</p>
</div>

### 11. Watch the ping on the cable {#s11}

<p class="col">Now you'll watch the actual frames go by. You need <strong>two windows at the same time</strong>: your h2 window listens to h2's end of the cable while your h1 window sends the ping. (If you closed them, step 2 shows how to open a shell in each.)</p>
<div class="cmds">
<div class="title">Commands in this step</div>
<div class="cmd-item">
<span class="where">In your h2 window: start this first and leave it running</span>
<div class="cmd-line"><span class="pr">h2 ~ </span>tcpdump -nn -e -i eth1</div>
<dl class="parts">
<dt>tcpdump</dt><dd>Prints a line for every frame that passes through an interface. It's a microphone held to the cable.</dd>
<dt>-nn</dt><dd>Show raw numbers. Don't try to turn addresses into names, which is slow and hides what you want to see.</dd>
<dt>-e</dt><dd>Include the MAC addresses on each line. You want them here.</dd>
<dt>-i eth1</dt><dd>Which interface to listen on: h2's end of the lab cable.</dd>
</dl>
<p class="why">It prints nothing until traffic appears. That's normal, so leave it waiting. Press <kbd>Ctrl</kbd>+<kbd>C</kbd> to stop it afterward.</p>
</div>
<div class="cmd-item">
<span class="where">In your h1 window</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh flush dev eth1; ping -c 1 192.168.0.2</div>
<dl class="parts">
<dt>ip neigh flush dev eth1</dt><dd>Make h1 forget h2's MAC (step 10), so you get to see ARP happen.</dd>
<dt>;</dt><dd>"Then": run the next command. Two commands on one line.</dd>
<dt>ping -c 1 192.168.0.2</dt><dd>Exactly one ping, so the output stays short.</dd>
</dl>
</div>
</div>
<details class="predict"><summary>h1 has just forgotten h2's MAC address. How many frames will cross the cable <em>before</em> the ping itself?</summary>
<p><strong>Two:</strong> the ARP question ("who has 192.168.0.2?") and its answer. h1 can't build the ping's frame until it knows h2's MAC.</p>
</details>
<figure>
<div class="fig-box">
<svg viewBox="0 0 760 420" role="img" aria-label="Sequence: h1 checks its routes, broadcasts an ARP request, h2 sends an ARP reply with its MAC, h1 saves it, then sends a ping and h2 replies.">
<defs>
<marker id="arrowL2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l2"/></marker>
<marker id="arrowL4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l4"/></marker>
</defs>
<rect x="80" y="14" width="140" height="44" rx="8" class="box"/>
<text x="150" y="34" text-anchor="middle" class="lbl-b">h1</text>
<text x="150" y="50" text-anchor="middle" class="lbl-sm mono">192.168.0.1</text>
<rect x="540" y="14" width="140" height="44" rx="8" class="box"/>
<text x="610" y="34" text-anchor="middle" class="lbl-b">h2</text>
<text x="610" y="50" text-anchor="middle" class="lbl-sm mono">192.168.0.2</text>
<line x1="150" y1="58" x2="150" y2="405" class="life"/>
<line x1="610" y1="58" x2="610" y2="405" class="life"/>
<rect x="160" y="74" width="280" height="40" rx="6" class="note"/>
<circle cx="160" cy="94" r="10" class="step"/><text x="160" y="98" text-anchor="middle" class="step-t">1</text>
<text x="178" y="91" class="lbl">checks its routing table (step 8):</text>
<text x="178" y="107" class="lbl-sm mono">192.168.0.2 → 192.168.0.0/24 dev eth1</text>
<circle cx="150" cy="150" r="10" class="step"/><text x="150" y="154" text-anchor="middle" class="step-t">2</text>
<line x1="162" y1="150" x2="600" y2="150" class="s-l2" marker-end="url(#arrowL2)"/>
<text x="380" y="140" text-anchor="middle" class="lbl t-l2" font-weight="600">ARP question, to ff:ff:ff:ff:ff:ff (everyone)</text>
<text x="380" y="168" text-anchor="middle" class="lbl-sm">"Who has 192.168.0.2? Tell 192.168.0.1"</text>
<circle cx="610" cy="210" r="10" class="step"/><text x="610" y="214" text-anchor="middle" class="step-t">3</text>
<line x1="598" y1="210" x2="160" y2="210" class="s-l2" marker-end="url(#arrowL2)"/>
<text x="380" y="200" text-anchor="middle" class="lbl t-l2" font-weight="600">ARP answer, to h1's MAC only</text>
<text x="380" y="228" text-anchor="middle" class="lbl-sm">"192.168.0.2 is at aa:c1:ab:62:bf:99"</text>
<rect x="160" y="250" width="280" height="34" rx="6" class="note"/>
<circle cx="160" cy="267" r="10" class="step"/><text x="160" y="271" text-anchor="middle" class="step-t">4</text>
<text x="178" y="271" class="lbl">saves it in its neighbor table (step 10)</text>
<circle cx="150" cy="320" r="10" class="step"/><text x="150" y="324" text-anchor="middle" class="step-t">5</text>
<line x1="162" y1="320" x2="600" y2="320" class="s-l4" marker-end="url(#arrowL4)"/>
<text x="380" y="310" text-anchor="middle" class="lbl t-l4" font-weight="600">ping: "ICMP echo request"</text>
<text x="380" y="338" text-anchor="middle" class="lbl-sm">frame addressed to aa:c1:ab:62:bf:99</text>
<circle cx="610" cy="375" r="10" class="step"/><text x="610" y="379" text-anchor="middle" class="step-t">6</text>
<line x1="598" y1="375" x2="160" y2="375" class="s-l4" marker-end="url(#arrowL4)"/>
<text x="380" y="365" text-anchor="middle" class="lbl t-l4" font-weight="600">reply: "ICMP echo reply"</text>
<text x="380" y="393" text-anchor="middle" class="lbl-sm">h2 already knows h1's MAC, because it was in the question</text>
</svg>
</div>
<figcaption>One ping with an empty neighbor table. The two ARP frames (teal) come first, then the ping and reply (violet). <strong>ICMP</strong> is the name of the protocol ping uses, and "echo request/reply" is ping's question and answer. A second ping would skip steps 2–4.</figcaption>
</figure>
<div class="anno">
<div class="cmd">what appears in your h2 window (real capture)</div>
<pre><span class="dim">21:31:32.226345</span><span class="n">1</span> <span class="m l2">aa:c1:ab:6a:fb:98 &gt; ff:ff:ff:ff:ff:ff</span><span class="n">2</span>, ethertype <span class="m l2">ARP</span> (0x0806)<span class="n">3</span>, <span class="dim">length 42</span>: Request who-has 192.168.0.2 tell 192.168.0.1<span class="dim">, length 28</span>
<span class="dim">21:31:32.226350</span>  <span class="m l2">aa:c1:ab:62:bf:99 &gt; aa:c1:ab:6a:fb:98</span>, ethertype <span class="m l2">ARP</span> (0x0806), <span class="dim">length 42</span>: Reply 192.168.0.2 is-at aa:c1:ab:62:bf:99<span class="dim">, length 28</span>
<span class="dim">21:31:32.226354</span>  <span class="m l2">aa:c1:ab:6a:fb:98 &gt; aa:c1:ab:62:bf:99</span>, ethertype <span class="m l3">IPv4</span> (0x0800), <span class="dim">length 98</span>: <span class="m l3">192.168.0.1 &gt; 192.168.0.2</span><span class="n">4</span>: <span class="m l4">ICMP echo request</span><span class="n">5</span>, <span class="dim">id 18416, seq 1, length 64</span>
<span class="dim">21:31:32.226364</span>  <span class="m l2">aa:c1:ab:62:bf:99 &gt; aa:c1:ab:6a:fb:98</span>, ethertype <span class="m l3">IPv4</span> (0x0800), <span class="dim">length 98</span>: <span class="m l3">192.168.0.2 &gt; 192.168.0.1</span>: <span class="m l4">ICMP echo reply</span>, <span class="dim">id 18416, seq 1, length 64</span></pre>
<ol class="callouts">
<li class="ignore"><span>1</span><span><span class="tag-ignore">ignore for now</span>The time, plus the dimmed lengths and ids.</span></li>
<li><span>2</span><span><strong>From MAC &gt; to MAC.</strong> The first frame goes to <code>ff:ff:ff:ff:ff:ff</code> (everyone): diagram step 2. The next goes back to h1's MAC only: step 3.</span></li>
<li><span>3</span><span><code>ethertype</code> says what's inside the frame: <code>ARP</code> or <code>IPv4</code>. Read down this column to see which kind of line you're looking at.</span></li>
<li><span>4</span><span><strong>From IP &gt; to IP.</strong> This only appears on IPv4 lines, because ARP frames carry no IP addresses in this spot.</span></li>
<li><span>5</span><span>The ping (request), and on the next line its reply.</span></li>
</ol>
</div>
<div class="aside col">
<strong>Only seeing the first line?</strong>
<p>That happens if you started tcpdump with <code>docker exec</code> but <em>without</em> <code>-it</code>. The frames still crossed the cable, but tcpdump isn't printing to a terminal, so it saves lines up and writes them out in a batch, sometimes only when it stops. Run it inside your h2 window as shown above, or add <code>-it</code> (<code>docker exec -it clab-lab00-h2 tcpdump -nn -e -i eth1</code>), or add <code>-l</code> ("print each line right away").</p>
</div>
<div class="aside swe col">
<strong>Software analogy</strong>
<p>It's the usual stdout buffering. When stdout isn't a terminal (<code>isatty()</code> is false), the C library switches from line buffering to block buffering. tcpdump's <code>-l</code> forces line buffering.</p>
</div>
<div class="aside col">
<strong>Extra lines you'll also see (all normal)</strong>
<div class="cmd-line">tcpdump: verbose output suppressed, use -v[v]... for full protocol decode
listening on eth1, link-type EN10MB (Ethernet), snapshot length 262144 bytes</div>
<p>tcpdump prints these two lines when it starts. Ignore them.</p>
<div class="cmd-line">… Request who-has 192.168.0.1 tell 192.168.0.2
… Reply 192.168.0.1 is-at aa:c1:ab:6a:fb:98</div>
<p>About 5 seconds after the ping, a second ARP pair usually appears. This is h2 double-checking the MAC it learned for h1, which is the <code>STALE</code> re-check from step 10. This time the question goes straight to h1's MAC rather than to everyone, because h2 already has a good guess.</p>
<p>When you press <kbd>Ctrl</kbd>+<kbd>C</kbd>, tcpdump prints a summary such as <code>6 packets captured</code>. Ignore it too.</p>
</div>

#### What one ping frame looks like

<p class="col">Each layer wraps the one inside it, like envelopes inside envelopes. This is called <strong>encapsulation</strong>. Line 3 of the capture is one frame shaped like this:</p>
<div class="encap" aria-label="An Ethernet frame containing an IP packet containing an ICMP echo request">
<div class="layer l2">
<span class="name">Ethernet frame: gets it across the cable</span>
<div class="field"><small>to (MAC)</small>aa:c1:ab:62:bf:99</div>
<div class="field"><small>from (MAC)</small>aa:c1:ab:6a:fb:98</div>
<div class="field"><small>what's inside</small>IPv4 (0x0800)</div>
<div class="layer l3">
<span class="name">IP packet: who it's really from and for</span>
<div class="field"><small>from (IP)</small>192.168.0.1</div>
<div class="field"><small>to (IP)</small>192.168.0.2</div>
<div class="layer l4">
<span class="name">ICMP: the ping itself</span>
<div class="field"><small>type</small>echo request</div>
</div>
</div>
</div>
</div>

<div class="aside limit col">
<strong>Where the envelope comparison breaks</strong>
<p>Real envelopes are sealed, and headers aren't. Any device that handles a frame can read as deep into it as it likes. The layers are about which part each device <em>needs</em> to read, and Lab 01 shows a device that reads only the outermost one.</p>
</div>

#### Keep a capture: save it to a file and open it in Wireshark {#s11-pcap}

<div class="col">
<p>A tcpdump window is gone the moment you close it, and so is everything it printed. To keep a capture, look at it later or show it to someone else, save the frames to a file instead. The standard format for that is a <strong>pcap</strong> file ("packet capture," ending in <code>.pcap</code>). It stores every byte of every frame, so nothing is lost the way it is when tcpdump prints one summary line per frame.</p>
<p>The tool for reading pcap files comfortably is <strong>Wireshark</strong>: a free desktop program, installed on your own computer, that shows each frame layer by layer and lets you click into any field. It's what most network engineers reach for when tcpdump's one-liners aren't enough.</p>
</div>
<div class="cmds">
<div class="title">Commands in this part of the step</div>
<div class="cmd-item">
<span class="where">In your h2 window: start this first and leave it running</span>
<div class="cmd-line"><span class="pr">h2 ~ </span>tcpdump -nn -i eth1 -w /tmp/ping.pcap arp or icmp</div>
<dl class="parts">
<dt>-w /tmp/ping.pcap</dt><dd>"Write": save the frames to this file instead of printing them. <code>/tmp</code> is a folder for temporary files inside h2.</dd>
<dt>arp or icmp</dt><dd>A <strong>filter</strong>: keep only ARP frames and ping (ICMP) frames. Without it, the file also fills up with background chatter you don't need here.</dd>
</dl>
<p class="why">With <code>-w</code>, tcpdump prints nothing per frame. The file is filling up quietly.</p>
</div>
<div class="cmd-item">
<span class="where">In your h1 window: the same as before</span>
<div class="cmd-line"><span class="pr">h1 ~ </span>ip neigh flush dev eth1; ping -c 1 192.168.0.2</div>
</div>
<div class="cmd-item">
<span class="where">Back in your h2 window: press <kbd>Ctrl</kbd>+<kbd>C</kbd> to stop the capture, then read the file back</span>
<div class="cmd-line"><span class="pr">h2 ~ </span>tcpdump -nn -e -r /tmp/ping.pcap</div>
<dl class="parts">
<dt>-r /tmp/ping.pcap</dt><dd>"Read": show the frames from this file instead of from an interface. The other flags mean what they did above.</dd>
</dl>
<p class="why"><b>Why:</b> a quick check that the file really holds what you expect, before you copy it anywhere.</p>
</div>
</div>
<div class="anno">
<div class="cmd">what appears in your h2 window (real output)</div>
<pre><span class="pr">h2 ~ </span>tcpdump -nn -i eth1 -w /tmp/ping.pcap arp or icmp
<span class="dim">tcpdump: listening on eth1, link-type EN10MB (Ethernet), snapshot length 262144 bytes</span>
^C<span class="m ok">4 packets captured</span><span class="n">1</span>
<span class="dim">4 packets received by filter
0 packets dropped by kernel</span>
<span></span>
<span class="pr">h2 ~ </span>tcpdump -nn -e -r /tmp/ping.pcap
<span class="dim">reading from file /tmp/ping.pcap, link-type EN10MB (Ethernet), snapshot length 262144</span>
<span class="dim">15:30:05.484374</span> aa:c1:ab:8f:76:1e &gt; ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: <span class="m l2">Request who-has 192.168.0.2 tell 192.168.0.1</span>, length 28<span class="n">2</span>
<span class="dim">15:30:05.484381</span> aa:c1:ab:61:a8:c0 &gt; aa:c1:ab:8f:76:1e, ethertype ARP (0x0806), length 42: <span class="m l2">Reply 192.168.0.2 is-at aa:c1:ab:61:a8:c0</span>, length 28
<span class="dim">15:30:05.484387</span> aa:c1:ab:8f:76:1e &gt; aa:c1:ab:61:a8:c0, ethertype IPv4 (0x0800), length 98: <span class="m l4">192.168.0.1 &gt; 192.168.0.2: ICMP echo request</span>, <span class="dim">id 26798, seq 1, length 64</span>
<span class="dim">15:30:05.484400</span> aa:c1:ab:61:a8:c0 &gt; aa:c1:ab:8f:76:1e, ethertype IPv4 (0x0800), length 98: <span class="m l4">192.168.0.2 &gt; 192.168.0.1: ICMP echo reply</span>, <span class="dim">id 26798, seq 1, length 64</span></pre>
<ol class="callouts">
<li><span>1</span><span>The frame count, printed when you stop the capture. Four is the ARP question, the ARP answer, the ping and the reply. If you waited a while before pressing <kbd>Ctrl</kbd>+<kbd>C</kbd>, you may get six: the second ARP pair from the note above.</span></li>
<li><span>2</span><span>The same four lines you watched live earlier, now read from the file. Your MAC addresses and times will differ.</span></li>
<li class="ignore"><span>3</span><span><span class="tag-ignore">ignore for now</span>The dimmed start-up lines: "link-type EN10MB" means "Ethernet," and the snapshot length is how many bytes of each frame tcpdump keeps (all of them).</span></li>
</ol>
</div>
<div class="col">
<p>The file is still <em>inside h2</em>. Wireshark runs on your computer, so the file has to come out of the container first.</p>
</div>
<div class="cmds">
<div class="title">Copy the file to your computer</div>
<div class="cmd-item">
<span class="where">On your computer (a terminal that isn't inside h1 or h2), from the folder you want the file in</span>
<div class="cmd-line"><span class="pr">$ </span>docker cp clab-lab00-h2:/tmp/ping.pcap .</div>
<dl class="parts">
<dt>docker cp</dt><dd>"Copy" a file between a container and your computer. It works in either direction.</dd>
<dt>clab-lab00-h2:/tmp/ping.pcap</dt><dd>From: the container's name, a colon, then the file's path inside it.</dd>
<dt>.</dt><dd>To: "the folder I'm in right now." The copy keeps the name <code>ping.pcap</code>.</dd>
</dl>
<p class="why">It prints nothing when it works. <code>ls -l ping.pcap</code> shows the copy is there.</p>
</div>
</div>
<div class="aside warn col">
<strong>Copy it before you destroy the lab</strong>
<p><code>containerlab destroy</code> deletes the containers, and everything inside them goes too, including <code>/tmp/ping.pcap</code>. If you destroy first, the capture is gone, and the only way to get it back is to deploy and capture again. Copy first, then destroy.</p>
</div>
<div class="col">
<p><strong>Opening it in Wireshark.</strong> Install Wireshark on your computer if it isn't already there. On Ubuntu or Debian that's <code>sudo apt install wireshark</code>, and <a href="https://www.wireshark.org/download.html" target="_blank" rel="noopener">wireshark.org</a> has it for everything else. If the installer asks whether non-superusers should be able to capture packets, either answer is fine: you're only opening files. Then:</p>
</div>
<div class="cmds">
<div class="title">Open the capture</div>
<div class="cmd-item">
<span class="where">On your computer, in the folder you copied the file to</span>
<div class="cmd-line"><span class="pr">$ </span>wireshark ping.pcap</div>
<p class="why">You can also start Wireshark from your app menu and use <b>File → Open</b>.</p>
</div>
</div>
<div class="col">
<p>Wireshark's window has three areas stacked on top of each other: a <strong>list</strong> with one row per frame, a <strong>details</strong> area for the row you click, and the frame's raw <strong>bytes</strong> at the bottom. The list for this file looks like this (output from <code>tshark</code>, Wireshark's text-only version, reading the same file):</p>
</div>
<div class="anno">
<div class="cmd">the four rows of Wireshark's list (real output)</div>
<pre><span class="dim">No.  Time     Source             Destination        Protocol Length</span> Info
  1 <span class="dim">0.000000</span> aa:c1:ab:8f:76:1e  Broadcast          <span class="m l2">ARP</span>      <span class="dim">42</span>     Who has 192.168.0.2? Tell 192.168.0.1<span class="n">1</span>
  2 <span class="dim">0.000007</span> aa:c1:ab:61:a8:c0  aa:c1:ab:8f:76:1e  <span class="m l2">ARP</span>      <span class="dim">42</span>     192.168.0.2 is at aa:c1:ab:61:a8:c0
  3 <span class="dim">0.000013</span> 192.168.0.1        192.168.0.2        <span class="m l4">ICMP</span>     <span class="dim">98</span>     Echo (ping) request <span class="dim">id=0x68ae, …</span>
  4 <span class="dim">0.000026</span> 192.168.0.2        192.168.0.1        <span class="m l4">ICMP</span>     <span class="dim">98</span>     Echo (ping) reply   <span class="dim">id=0x68ae, …</span> <span class="m ok">(request in 3)</span><span class="n">2</span></pre>
<ol class="callouts">
<li><span>1</span><span>Wireshark writes <code>ff:ff:ff:ff:ff:ff</code> as <strong>Broadcast</strong>. And for ARP rows it shows MAC addresses as Source and Destination, but for ping rows it shows IP addresses: it picks the most useful layer for each row.</span></li>
<li><span>2</span><span>Wireshark matches each reply to its request for you: "this answers frame 3."</span></li>
<li class="ignore"><span>3</span><span><span class="tag-ignore">ignore for now</span>Time (seconds since the first frame), Length (bytes), and the <code>id</code> details at the end (shortened to <code>…</code> here). Wireshark's colors and your own column widths will look a little different too.</span></li>
</ol>
</div>
<div class="anno">
<div class="cmd">click row 3: the top of the details area (real output)</div>
<pre><span class="dim">Frame 3: Packet, 98 bytes on wire (784 bits), 98 bytes captured (784 bits)</span>
<span class="m l2">Ethernet II, Src: aa:c1:ab:8f:76:1e, Dst: aa:c1:ab:61:a8:c0</span><span class="n">1</span>
<span class="m l3">Internet Protocol Version 4, Src: 192.168.0.1, Dst: 192.168.0.2</span>
<span class="m l4">Internet Control Message Protocol</span></pre>
<ol class="callouts">
<li><span>1</span><span>The same three envelopes as the diagram above, in the same order: the Ethernet frame, the IP packet inside it, and the ping (ICMP) inside that. Click the small arrow next to any of them to open it up and see every field.</span></li>
</ol>
</div>
<div class="aside swe col">
<strong>Software analogy</strong>
<p>tcpdump's live view is like printing log lines to a terminal; a pcap file is like writing them to a log file. Wireshark is the log viewer that parses each entry into a structured, clickable tree.</p>
</div>

### 12. Break it on purpose {#s12}

<div class="col">
<p>Here are five mistakes everyone makes, each one breaking part of the rule from step 6. For each, you get the exact commands, the real symptoms, a picture of where the traffic actually goes, and the fix. Recognizing these quickly is most of what troubleshooting is.</p>
<p><strong>Reset before each one</strong>, so you start from a clean lab cable:</p>
</div>
<div class="cmds">
<div class="title">Reset command (run on both h1 and h2)</div>
<div class="cmd-item">
<div class="cmd-line"><span class="pr">h1 ~ </span>ip addr flush dev eth1</div>
<dl class="parts">
<dt>ip addr flush dev eth1</dt><dd>"Remove every IP address from eth1." The route that came with the address disappears too.</dd>
</dl>
<p class="why">Run it on h2 as well. Then each case below tells you what to add.</p>
<p class="why"><b>Only ever flush <code>eth1</code>.</b> <code>ip addr flush dev eth0</code> would remove the management address and the default route, and cut the node off from your computer. If that happens, restart the lab (<code>containerlab destroy</code>, then <code>containerlab deploy</code>).</p>
</div>
</div>
<article class="case" id="s12a">
<header><span class="eyebrow">12A · Breaks nothing, but fools you</span><h3>Pinging your own address</h3></header>
<div class="case-body">
<span class="verdict-chip lies">ping says success, cable never used</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 190" role="img" aria-label="h1 pings its own address; the ping loops through lo inside h1 and never reaches the cable.">
<defs><marker id="aV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l4"/></marker></defs>
<rect x="30" y="20" width="220" height="130" rx="10" class="box"/><text x="48" y="44" class="lbl-b">h1</text><text x="48" y="62" class="lbl-sm mono">192.168.0.1</text>
<rect x="232" y="58" width="36" height="24" rx="4" class="port"/><text x="250" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="390" y="20" width="220" height="130" rx="10" class="box"/><text x="592" y="44" text-anchor="end" class="lbl-b">h2</text><text x="592" y="62" text-anchor="end" class="lbl-sm mono">192.168.0.2</text>
<rect x="372" y="58" width="36" height="24" rx="4" class="port"/><text x="390" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<line x1="268" y1="70" x2="372" y2="70" class="cable-thin"/>
<text x="320" y="100" text-anchor="middle" class="lbl-sm">cable: nothing on it</text>
<circle cx="120" cy="108" r="13" class="port"/><text x="120" y="112" text-anchor="middle" class="lbl-sm mono">lo</text>
<path d="M 150 100 C 200 80, 200 140, 150 120" class="s-l4" marker-end="url(#aV)"/>
<text x="205" y="140" class="lbl-sm t-l4">ping → itself</text>
<text x="320" y="178" text-anchor="middle" class="lbl">h1 runs: ping 192.168.0.1</text>
</svg>
</div>
</figure>
<div class="kv">
<span>You run</span><div><pre><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1
<span class="pr">h1 ~ </span>ping -c 2 192.168.0.1</pre></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m ok">2 received, 0% packet loss</span></pre><p>It looks like a success, even if h2 has no address or the cable is unplugged.</p></div>
<span>Find it</span><div><pre><span class="pr">h1 ~ </span>ip route get 192.168.0.1
<span class="m bad">local</span> 192.168.0.1 <span class="m bad">dev lo</span> src 192.168.0.1</pre><p><code>local … dev lo</code> means "that's me." The ping never left h1.</p></div>
<span>Why</span><div><p>192.168.0.1 is h1's own house. Anything a machine sends to its own address is delivered internally (step 8).</p></div>
<span>Fix</span><div><p>Ping the <em>other</em> machine's address: from h1, that's <code>192.168.0.2</code>.</p></div>
</div>
</div>
</article>
<article class="case" id="s12b">
<header><span class="eyebrow">12B · Breaks rule 1: same street</span><h3>A typo puts h2 on a different street</h3></header>
<div class="case-body">
<span class="verdict-chip fails">ping fails</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 230" role="img" aria-label="h1 doesn't recognize 192.168.5.2 as a neighbor, so the ping leaves through eth0 to the management network and your computer, and never reaches h2.">
<defs><marker id="aB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-bad"/></marker></defs>
<rect x="30" y="20" width="220" height="120" rx="10" class="box"/><text x="48" y="44" class="lbl-b">h1</text><text x="48" y="62" class="lbl-sm mono">192.168.0.1/24</text>
<rect x="232" y="58" width="36" height="24" rx="4" class="port"/><text x="250" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="112" y="128" width="36" height="24" rx="4" class="port"/><text x="130" y="144" text-anchor="middle" class="lbl-sm mono">eth0</text>
<rect x="390" y="20" width="220" height="120" rx="10" class="box"/><text x="592" y="44" text-anchor="end" class="lbl-b">h2</text><text x="592" y="62" text-anchor="end" class="lbl-sm mono t-bad">192.168.5.2/24</text>
<rect x="372" y="58" width="36" height="24" rx="4" class="port"/><text x="390" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="492" y="128" width="36" height="24" rx="4" class="port"/><text x="510" y="144" text-anchor="middle" class="lbl-sm mono">eth0</text>
<line x1="268" y1="70" x2="372" y2="70" class="cable-thin"/>
<text x="320" y="100" text-anchor="middle" class="lbl-sm">cable: unused</text>
<line x1="130" y1="152" x2="130" y2="185" class="mg"/><line x1="510" y1="152" x2="510" y2="185" class="mg"/>
<rect x="30" y="185" width="580" height="34" rx="6" class="mgbar"/>
<text x="320" y="206" text-anchor="middle" class="lbl-sm">management network → your computer (172.20.20.1) → your home network</text>
<polyline points="138,152 138,180 300,180" class="s-bad" marker-end="url(#aB)"/>
<text x="226" y="176" class="lbl-sm t-bad">goes to "default", escapes, never reaches h2</text>
</svg>
</div>
</figure>
<div class="kv">
<span>You run</span><div><pre><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1
<span class="pr">h2 ~ </span>ip addr add 192.168.<span class="m bad">5</span>.2/24 dev eth1
<span class="pr">h1 ~ </span>ping -c 2 -W 1 192.168.5.2</pre><p><code>-W 1</code> = wait only 1 second for each reply, so you're not kept waiting.</p></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m bad">0 received, 100% packet loss</span></pre></div>
<span>Find it</span><div><pre><span class="pr">h1 ~ </span>ip route get 192.168.5.2
192.168.5.2 <span class="m bad">via 172.20.20.1 dev eth0</span> src 172.20.20.2</pre><p><code>via 172.20.20.1 dev eth0</code> means h1 used its <strong>default</strong> route: the ping went to your computer, not down the lab cable.</p></div>
<span>Why</span><div><p>h1's street is 192.168.<strong>0</strong>. 192.168.<strong>5</strong>.2 is on a different street, so h1 doesn't treat it as a neighbor and sends the ping to the fallback route instead: out eth0 to your computer. Your computer passes it on out its own default route, to your home router (the same path as your computer's ping in step 9). Nothing answers, and h2 never sees it.</p></div>
<span>Fix</span><div><pre><span class="pr">h2 ~ </span>ip addr del 192.168.5.2/24 dev eth1
<span class="pr">h2 ~ </span>ip addr add 192.168.0.2/24 dev eth1</pre><p><code>ip addr del</code> is the opposite of <code>add</code>: you give the same address and interface.</p></div>
</div>
</div>
</article>
<article class="case" id="s12c">
<header><span class="eyebrow">12C · Breaks rule 2: different house numbers</span><h3>Both machines get the same address</h3></header>
<div class="case-body">
<span class="verdict-chip lies">ping says success, nobody talks to anybody</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 190" role="img" aria-label="Both h1 and h2 claim 192.168.0.1; each one's ping to that address loops back to itself.">
<defs><marker id="aV2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l4"/></marker></defs>
<rect x="30" y="20" width="220" height="130" rx="10" class="box"/><text x="48" y="44" class="lbl-b">h1</text><text x="48" y="62" class="lbl-sm mono t-bad">192.168.0.1</text>
<rect x="232" y="58" width="36" height="24" rx="4" class="port"/><text x="250" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="390" y="20" width="220" height="130" rx="10" class="box"/><text x="592" y="44" text-anchor="end" class="lbl-b">h2</text><text x="592" y="62" text-anchor="end" class="lbl-sm mono t-bad">192.168.0.1</text>
<rect x="372" y="58" width="36" height="24" rx="4" class="port"/><text x="390" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<line x1="268" y1="70" x2="372" y2="70" class="cable-thin"/>
<text x="320" y="100" text-anchor="middle" class="lbl-sm">cable: unused</text>
<circle cx="120" cy="108" r="13" class="port"/><text x="120" y="112" text-anchor="middle" class="lbl-sm mono">lo</text>
<path d="M 150 100 C 200 80, 200 140, 150 120" class="s-l4" marker-end="url(#aV2)"/>
<circle cx="520" cy="108" r="13" class="port"/><text x="520" y="112" text-anchor="middle" class="lbl-sm mono">lo</text>
<path d="M 490 100 C 440 80, 440 140, 490 120" class="s-l4" marker-end="url(#aV2)"/>
<text x="320" y="178" text-anchor="middle" class="lbl">each one, pinging "the other," is really pinging itself</text>
</svg>
</div>
</figure>
<div class="kv">
<span>You run</span><div><pre><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1
<span class="pr">h2 ~ </span>ip addr add 192.168.0.<span class="m bad">1</span>/24 dev eth1     <span class="pr"># should have been .2</span>
<span class="pr">h2 ~ </span>ping -c 2 192.168.0.1</pre></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m ok">2 received, 0% packet loss</span></pre><p>It "works", but only because h2 is pinging itself (case 12A).</p></div>
<span>Find it</span><div><pre><span class="pr">h1 ~ </span>arping -D -I eth1 -c 2 192.168.0.1
ARPING 192.168.0.1 from 0.0.0.0 eth1
<span class="m bad">Unicast reply from 192.168.0.1 [AA:C1:AB:62:BF:99]</span>
Received 1 response(s)</pre>
<dl class="parts">
<dt>arping</dt><dd>Sends ARP questions ("who has this address?") by hand.</dd>
<dt>-D</dt><dd>"Duplicate check": is anyone <em>else</em> on the cable using this address?</dd>
<dt>-I eth1 -c 2</dt><dd>Ask on eth1, twice.</dd>
</dl>
<p>Any reply means another machine claims your address. The MAC in brackets tells you which one: compare it with h2's <code>ip -br link</code>.</p></div>
<span>Why</span><div><p>Two houses with the same number. Each machine treats 192.168.0.1 as "me," so neither ever sends anything onto the cable. On real networks this causes intermittent, maddening failures.</p></div>
<span>Fix</span><div><pre><span class="pr">h2 ~ </span>ip addr del 192.168.0.1/24 dev eth1
<span class="pr">h2 ~ </span>ip addr add 192.168.0.2/24 dev eth1</pre></div>
</div>
</div>
</article>
<article class="case" id="s12d">
<header><span class="eyebrow">12D · Breaks rule 3: the connected interface</span><h3>h1's address goes on eth0 instead of eth1</h3></header>
<div class="case-body">
<span class="verdict-chip lies">ping says success, over the wrong network</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 230" role="img" aria-label="h1's address is on eth0, so the ping goes down eth0 across the management network to h2's eth0, and h2 answers; the lab cable carries only the reply.">
<defs>
<marker id="aB2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-bad"/></marker>
<marker id="aV3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l4"/></marker>
</defs>
<rect x="30" y="20" width="220" height="120" rx="10" class="box"/><text x="48" y="44" class="lbl-b">h1</text><text x="48" y="62" class="lbl-sm mono">192.168.0.1/24 on <tspan class="t-bad">eth0</tspan></text>
<rect x="232" y="58" width="36" height="24" rx="4" class="port"/><text x="250" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="112" y="128" width="36" height="24" rx="4" class="port"/><text x="130" y="144" text-anchor="middle" class="lbl-sm mono">eth0</text>
<rect x="390" y="20" width="220" height="120" rx="10" class="box"/><text x="592" y="44" text-anchor="end" class="lbl-b">h2</text><text x="592" y="62" text-anchor="end" class="lbl-sm mono">192.168.0.2/24 on eth1</text>
<rect x="372" y="58" width="36" height="24" rx="4" class="port"/><text x="390" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="492" y="128" width="36" height="24" rx="4" class="port"/><text x="510" y="144" text-anchor="middle" class="lbl-sm mono">eth0</text>
<line x1="268" y1="70" x2="372" y2="70" class="cable-thin"/>
<line x1="370" y1="86" x2="272" y2="86" class="s-l4" stroke-dasharray="5 4" marker-end="url(#aV3)"/>
<text x="320" y="108" text-anchor="middle" class="lbl-sm t-l4">only the reply uses the cable</text>
<line x1="130" y1="152" x2="130" y2="185" class="mg"/><line x1="510" y1="152" x2="510" y2="185" class="mg"/>
<rect x="30" y="185" width="580" height="34" rx="6" class="mgbar"/>
<polyline points="138,152 138,198 502,198 502,158" class="s-bad" marker-end="url(#aB2)"/>
<text x="320" y="192" text-anchor="middle" class="lbl-sm t-bad">the ping crosses the management network</text>
</svg>
</div>
</figure>
<div class="kv">
<span>You run</span><div><pre><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev <span class="m bad">eth0</span>     <span class="pr"># should have been eth1</span>
<span class="pr">h2 ~ </span>ip addr add 192.168.0.2/24 dev eth1
<span class="pr">h1 ~ </span>ping -c 2 192.168.0.2</pre></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m ok">2 received, 0% packet loss</span></pre><p>This one is sneaky: it really does reach h2, just not over the lab cable.</p></div>
<span>Find it</span><div><pre><span class="pr">h1 ~ </span>ip route get 192.168.0.2
192.168.0.2 <span class="m bad">dev eth0</span> src 192.168.0.1
<span></span>
<span class="pr">h1 ~ </span>ip -br addr show eth0
eth0@if41  UP  172.20.20.2/24 <span class="m bad">192.168.0.1/24</span> ...</pre><p>The route says <code>dev eth0</code>, and the address is sitting on eth0 next to the management address.</p></div>
<span>Why</span><div><p>Linux made the route "192.168.0.x is out <em>eth0</em>" (step 8), because that's where you put the address. h2's eth0 is on the same management network, and Linux answers ARP questions for any of its own addresses on <em>any</em> interface, so h2 answered from eth0. The lab cable carried only h2's reply. In a real network, this is how traffic ends up on a network it was never meant to touch.</p></div>
<span>Fix</span><div><pre><span class="pr">h1 ~ </span>ip addr del 192.168.0.1/24 dev eth0
<span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1</pre><p>Then check that <code>ip route get 192.168.0.2</code> says <code>dev eth1</code>.</p><p><strong>Do this fix before moving on.</strong> The reset command only clears <code>eth1</code>, so it won't remove an address left on <code>eth0</code>.</p></div>
</div>
</div>
</article>
<article class="case" id="s12e">
<header><span class="eyebrow">12E · Breaks rule 1 again: same prefix length</span><h3>h2 is given /32 instead of /24</h3></header>
<div class="case-body">
<span class="verdict-chip fails">ping fails, but only on the way back</span>
<figure>
<div class="fig-box">
<svg viewBox="0 0 640 230" role="img" aria-label="The ping reaches h2 over the lab cable, but h2's reply leaves through eth0 to the management network and never gets back to h1.">
<defs>
<marker id="aB3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-bad"/></marker>
<marker id="aV4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="t-l4"/></marker>
</defs>
<rect x="30" y="20" width="220" height="120" rx="10" class="box"/><text x="48" y="44" class="lbl-b">h1</text><text x="48" y="62" class="lbl-sm mono">192.168.0.1/24</text>
<rect x="232" y="58" width="36" height="24" rx="4" class="port"/><text x="250" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="112" y="128" width="36" height="24" rx="4" class="port"/><text x="130" y="144" text-anchor="middle" class="lbl-sm mono">eth0</text>
<rect x="390" y="20" width="220" height="120" rx="10" class="box"/><text x="592" y="44" text-anchor="end" class="lbl-b">h2</text><text x="592" y="62" text-anchor="end" class="lbl-sm mono">192.168.0.2<tspan class="t-bad">/32</tspan></text>
<rect x="372" y="58" width="36" height="24" rx="4" class="port"/><text x="390" y="74" text-anchor="middle" class="lbl-sm mono">eth1</text>
<rect x="492" y="128" width="36" height="24" rx="4" class="port"/><text x="510" y="144" text-anchor="middle" class="lbl-sm mono">eth0</text>
<line x1="268" y1="70" x2="372" y2="70" class="cable-thin"/>
<line x1="272" y1="64" x2="368" y2="64" class="s-l4" marker-end="url(#aV4)"/>
<text x="320" y="56" text-anchor="middle" class="lbl-sm t-l4">ping arrives</text>
<line x1="130" y1="152" x2="130" y2="185" class="mg"/><line x1="510" y1="152" x2="510" y2="185" class="mg"/>
<rect x="30" y="185" width="580" height="34" rx="6" class="mgbar"/>
<polyline points="502,152 502,180 340,180" class="s-bad" marker-end="url(#aB3)"/>
<text x="495" y="172" text-anchor="end" class="lbl-sm t-bad">reply never reaches h1</text>
</svg>
</div>
</figure>
<div class="kv">
<span>You run</span><div><pre><span class="pr">h1 ~ </span>ip addr add 192.168.0.1/24 dev eth1
<span class="pr">h2 ~ </span>ip addr add 192.168.0.2<span class="m bad">/32</span> dev eth1     <span class="pr"># or no prefix at all: same thing</span>
<span class="pr">h1 ~ </span>ping -c 2 -W 1 192.168.0.2</pre></div>
<span>You see</span><div><pre>2 packets transmitted, <span class="m bad">0 received, 100% packet loss</span>
<span></span>
<span class="pr">h1 ~ </span>ip neigh show dev eth1
192.168.0.2 lladdr aa:c1:ab:62:bf:99 <span class="m ok">REACHABLE</span></pre><p>Confusing: the ping fails, yet h1 <em>did</em> learn h2's MAC through ARP. So the cable works.</p></div>
<span>Find it</span><div><p>First, in your h2 window, start a capture and leave it running. Then re-run the ping in your h1 window. Press <kbd>Ctrl</kbd>+<kbd>C</kbd> in the h2 window afterward.</p><pre><span class="pr">h2 ~ </span>tcpdump -nn -i eth1 icmp
IP 192.168.0.1 &gt; 192.168.0.2: ICMP echo request, ...
IP 192.168.0.1 &gt; 192.168.0.2: ICMP echo request, ...     <span class="pr"># requests arrive, no replies leave</span>
<span></span>
<span class="pr">h2 ~ </span>ip route get 192.168.0.1
192.168.0.1 <span class="m bad">via 172.20.20.1 dev eth0</span></pre><p>(<code>icmp</code> at the end of tcpdump means "only show ping traffic.") The ping arrives at h2, but h2 sends its reply out the default route.</p></div>
<span>Why</span><div><p><code>/32</code> means all 32 bits are street: a street with exactly one house, h2's. So h2 believes it has no neighbors at all, and h1's address looks "far away." The ping gets in, but the reply goes out the default route to your computer, which passes it on to your home network, so it never gets back to h1. Always check <strong>both</strong> machines' routes, because problems can be one-way.</p></div>
<span>Fix</span><div><pre><span class="pr">h2 ~ </span>ip addr del 192.168.0.2/32 dev eth1
<span class="pr">h2 ~ </span>ip addr add 192.168.0.2/24 dev eth1</pre></div>
</div>
</div>
</article>
<div class="aside col">
<strong>Bonus: the reserved house numbers</strong>
<p>On h2, Linux lets you run <code>ip addr add 192.168.0.255/24 dev eth1</code> without complaint. But <code>.255</code> means "everyone on the street" (step 6). From h1, <code>ping 192.168.0.255</code> refuses with <code>Do you want to ping broadcast? Then -b.</code> Only give machines house numbers <code>.1</code> to <code>.254</code>.</p>
</div>
<div class="tbl">
<table>
<thead><tr><th>Symptom</th><th>First command to run</th><th>Likely case</th></tr></thead>
<tbody>
<tr><td>Ping works, suspiciously fast, even with the cable down</td><td><code>ip route get &lt;address&gt;</code> shows <code>local … dev lo</code></td><td>12A or 12C</td></tr>
<tr><td>100% loss, and the route says <code>via 172.20.20.1</code></td><td><code>ip -br addr</code> on both: compare the streets</td><td>12B</td></tr>
<tr><td>Ping works, but the route says <code>dev eth0</code></td><td><code>ip -br addr show eth0</code></td><td>12D</td></tr>
<tr><td>100% loss, but <code>ip neigh</code> shows the other MAC</td><td><code>ip route get</code> <em>on the other machine</em></td><td>12E</td></tr>
</tbody>
</table>
</div>

### 13. Try your own setup {#s13}

<p class="col">Type in any addresses and this works out what Linux would do, step by step, using the same rules you just saw. Use it to predict, then try it for real in the lab. The buttons load cases 12B–12E, plus the bonus <code>.255</code> case. (12A isn't included, because the tool always pings h2's address.)</p>
<PingSimulator />

<div class="takeaways">
<strong>Takeaways from part 4</strong>
<ul>
<li>ARP asks everyone "who has this IP?", the owner answers, and the answer is cached in the neighbor table. Flushing it is safe.</li>
<li>A first ping is an ARP question and answer, then the ping and its reply.</li>
<li>A successful ping only proves <em>something</em> answered. Check which interface it used, on both machines.</li>
</ul>
</div>

### Cheat sheet {#cheat}

<p class="col">Every command from this guide: the question it answers, and where to look in its output.</p>
<div class="tbl">
<table>
<thead><tr><th>Question</th><th>Command</th><th>Look at</th></tr></thead>
<tbody>
<tr><td>Start / stop the lab</td><td><code>containerlab deploy</code> · <code>containerlab destroy</code></td><td>The table: names, <code>running</code></td></tr>
<tr><td>Get a shell in a node</td><td><code>docker exec -it clab-lab00-h1 zsh</code></td><td>Prompt changes to <code>h1 ~</code>. <code>exit</code> to leave.</td></tr>
<tr><td>Run one command in a node</td><td><code>docker exec clab-lab00-h1 &lt;cmd&gt;</code></td><td>Same output as inside</td></tr>
<tr><td>What interfaces, and are they on?</td><td><code>ip -br link</code></td><td>Name (col 1), <code>UP</code>/<code>DOWN</code> (col 2), MAC (col 3)</td></tr>
<tr><td>Which interface is the other end of the cable?</td><td><code>ip -d link show eth1</code></td><td>The number at the start, and after <code>@if</code></td></tr>
<tr><td>What IP addresses do I have?</td><td><code>ip -br addr</code></td><td><code>a.b.c.d/nn</code>. Skip the long IPv6 ones.</td></tr>
<tr><td>Give / remove an address</td><td><code>ip addr add 192.168.0.1/24 dev eth1</code> · <code>ip addr del …</code> · <code>ip addr flush dev eth1</code></td><td>Then check <code>ip -br addr</code></td></tr>
<tr><td>What are my routes?</td><td><code>ip route</code></td><td>Street → <code>dev</code>. <code>proto kernel</code> = automatic.</td></tr>
<tr><td>Which way would traffic to X go?</td><td><code>ip route get X</code></td><td><code>dev eth1</code> = lab cable · <code>via 172.20.20.1 dev eth0</code> = default · <code>local … dev lo</code> = me</td></tr>
<tr><td>Can I reach X?</td><td><code>ping -c 3 X</code></td><td><code>3 received</code>, then confirm with <code>ip route get X</code></td></tr>
<tr><td>Reach a node from my own computer</td><td><code>ping -c 3 &lt;management address&gt;</code></td><td>Works over the management network only. Lab addresses aren't reachable from your computer.</td></tr>
<tr><td>Whose MAC addresses have I learned?</td><td><code>ip neigh show dev eth1</code> · <code>ip neigh flush dev eth1</code></td><td>IP → <code>lladdr</code> MAC, state</td></tr>
<tr><td>Is anyone else using my address?</td><td><code>arping -D -I eth1 -c 2 &lt;my address&gt;</code></td><td>Any reply = a duplicate</td></tr>
<tr><td>What's actually on the cable?</td><td><code>tcpdump -nn -e -i eth1</code></td><td>MAC &gt; MAC, <code>ethertype</code>, then IP &gt; IP</td></tr>
<tr><td>Save a capture to a file (in a node)</td><td><code>tcpdump -nn -i eth1 -w /tmp/x.pcap arp or icmp</code>, then read it with <code>tcpdump -nn -e -r /tmp/x.pcap</code></td><td>nothing per frame; <code>N packets captured</code> on <kbd>Ctrl</kbd>+<kbd>C</kbd></td></tr>
<tr><td>Copy it out (on your computer, <em>before</em> destroying the lab)</td><td><code>docker cp clab-lab00-h2:/tmp/x.pcap .</code>, then <code>wireshark x.pcap</code></td><td>no output when it works</td></tr>
</tbody>
</table>
</div>

### Check yourself {#self-check}

Try to answer each one before opening it.

**1.** On h1, `ip -d link show eth1` starts with `44: eth1@if45`. On h2, it starts with `45: eth1@if44`. What does that tell you?

<details class="answer"><summary>Answer</summary><p>They're the two ends of the same virtual cable (a veth pair). Each interface's own number appears at the start of its line, and each records its partner's number after <code>@if</code>.</p></details>

**2.** You give h1 `10.20.0.1/24` and h2 `10.20.0.2/24`, both on `eth1`. Can they ping each other?

<details class="answer"><summary>Answer</summary><p>Yes. Same street (10.20.0, same <code>/24</code>), different house numbers, and both addresses are on the interface that's actually connected.</p></details>

**3.** On h1, `ping 192.168.0.1` succeeds. Does that prove the lab cable works?

<details class="answer"><summary>Answer</summary><p>No. That's h1's own address, so the ping never left h1. <code>ip route get 192.168.0.1</code> would say <code>local … dev lo</code>.</p></details>

**4.** Why does the first ping to h2 put two extra frames on the cable?

<details class="answer"><summary>Answer</summary><p>h1 needs h2's MAC address to build the frame, so it first asks with ARP (one question to everyone, one answer back). The answer is cached in h1's neighbor table, so the next ping skips it.</p></details>

**5.** Your computer can ping h1's management address, but not `192.168.0.1`. Why?

<details class="answer"><summary>Answer</summary><p>Your computer is on the management network, not the lab cable. It has no route to 192.168.0.x, so it sends the ping out its own default route, toward your home router, and h1 never sees it.</p></details>

#### You've finished the guide when you can, without the walkthrough (the cheat sheet is fine):

<ul class="checks">
<li>start the lab and open a shell in h1</li>
<li>show that h1's and h2's <code>eth1</code> are one cable</li>
<li>give both hosts addresses, ping, and <em>prove</em> the ping used <code>eth1</code></li>
<li>point out the ARP question, ARP answer, ping and reply in a capture</li>
<li>name the case from step 12 when you see its symptom</li>
</ul>
<footer>
<p><strong>Next:</strong> the <a href="EXERCISES">exercises</a> for this lab. They practice these skills with different addresses. Keep this guide open next to them and use the cheat sheet.</p>
<p>Comes back in: MAC addresses, broadcast and ARP in Module 1 (Lab 01) · other street sizes in Module 2 · routers and reaching other streets in Module 3.</p>
</footer>
