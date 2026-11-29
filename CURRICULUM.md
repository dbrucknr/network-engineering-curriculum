# Network Engineering Curriculum

A self-paced path from "software engineer who knows nothing about networks" to
"can design, build, troubleshoot, and automate a multi-router network."
Every module pairs concepts with a hands-on containerlab lab.

---

## How to use this curriculum

**Start here:** [Set up your computer](SETUP.md), then Lab 00's guide,
[Connect Two Linux Hosts](labs/00-orientation/guide.md). It walks you through the lab and
explains the handful of ideas every later lab depends on.

**The loop for every module:**

1. **Read**: work through the concepts and the suggested reading.
2. **Build**: deploy the lab and work through the exercises. Early labs show you each
   command and its output first, then give you a variation to try yourself.
3. **Observe**: capture packets (`tcpdump` / Wireshark) for anything you configured.
   Seeing the protocol on the wire is what makes it stick.
4. **Break**: deliberately misconfigure things and diagnose the symptoms.
   Troubleshooting is most of the real job.
5. **Record**: fill in the lab's `notes.md`, especially the "What confused me" parts. From
   Module 3 on, you'll also write short explanations in your own words.
6. **Checkpoint**: you're done when you can meet every "Done when" item *without the guide*.
   A cheat sheet is fine: the goal is knowing what to do and why, not memorizing every flag.

**Pacing:** the time estimates assume roughly 5–8 hours/week. Spend longer if you need to.
Modules 1–3 are the foundation for everything else, so don't rush them.

**Lab layout** (created as you reach each module):

```
labs/
  NN-short-name/
    topology.clab.yml   # the containerlab topology
    README.md           # what the lab models and how to deploy it
    guide.md            # step-by-step visual walkthrough: read and follow this first
    EXERCISES.md        # practice on your own, keeping the guide open
    configs/            # starting configs, if any
    notes.md            # YOUR notes and explanations
```

---

## Progress tracker

- [ ] Module 0: Orientation & Tooling
- [ ] Module 1: Network Models & Ethernet (Layer 2)
- [ ] Module 2: IP Addressing & Subnetting (Layer 3)
- [ ] Module 3: Routing Fundamentals
- [ ] Module 4: Dynamic Routing with OSPF
- [ ] Module 5: Switching in Depth (VLANs, STP, LACP)
- [ ] Module 6: Transport & Network Services
- [ ] Module 7: BGP
- [ ] Module 8: Data Center Fabrics (Leaf-Spine, EVPN/VXLAN)
- [ ] Module 9: Network Automation & Observability
- [ ] Module 10: Capstone

---

## Module 0: Orientation & Tooling (~1 week)

**Why:** you need to be comfortable with the tools before they can teach you anything.

**Objectives**
- Understand what containerlab does: containers as network nodes, veth pairs as cables.
- Know the containerlab lifecycle: `deploy`, `inspect`, `destroy`, `graph`.
- Use the core Linux networking commands confidently.
- Capture and read packets.

**Key concepts / commands**
- `containerlab deploy -t <file>`, `containerlab inspect`, `containerlab destroy --cleanup`
- `docker exec -it <node> bash` / `ssh admin@<node>`
- `ip addr`, `ip link`, `ip route`, `ip neigh`, `ss -tulpn`
- `ping`, `traceroute`, `tcpdump -i <if> -nn`, Wireshark basics
- Network namespaces: `ip netns`, and how containerlab uses them

**Lab 00: Connect Two Linux Hosts** (`labs/00-orientation/`). Two Linux hosts joined by one
cable. Practice the lifecycle, get into each node, trace a veth cable, address both hosts,
capture your first packets, and diagnose common addressing mistakes.

**Done when**
- [ ] You can deploy, inspect, and destroy a lab from memory.
- [ ] You can explain what a veth pair is and how containerlab wires two nodes together.
- [ ] You can run tcpdump on a lab link and save a `.pcap` to open in Wireshark.

---

## Module 1: Network Models & Ethernet, Layer 2 (~1–2 weeks)

**Why:** every packet travels inside an Ethernet frame. If you don't understand L2,
L3 problems will look like magic.

**Objectives**
- Explain the OSI and TCP/IP models and *why* layering exists (encapsulation).
- Describe an Ethernet frame: MAC addresses, EtherType, payload.
- Explain how a switch learns MACs and forwards, floods, or filters frames.
- Explain ARP: how an IP address gets resolved to a MAC address.
- Distinguish unicast, broadcast, and multicast.

**Key concepts:** encapsulation, MAC address, broadcast domain, collision domain
(historical), MAC address table, ARP request/reply, ARP cache, MTU.

**Lab 01: Build a Switch** (`labs/01-ethernet-arp/`). Four hosts and a box you turn into a
switch (a Linux bridge). See why switches exist, watch one learn, flood and forget, read a
frame byte by byte, put names to the layers, and diagnose duplicate IPs, duplicate MACs and
detached ports. The exercises split it into two switches: your first broadcast domains.

**Done when**
- [ ] You can draw the encapsulation of an HTTP request from application down to Ethernet.
- [ ] You can predict and then confirm with tcpdump the exact frames exchanged in a first ping between two hosts.
- [ ] You can explain why a switch floods unknown-unicast frames.

---

## Module 2: IP Addressing & Subnetting, Layer 3 (~2 weeks)

**Why:** subnetting is the arithmetic of networking. It shows up in every module after this one.

**Objectives**
- Read and write IPv4 addresses in CIDR notation; convert between masks and prefixes.
- Calculate network address, broadcast address, usable host range, and host count for any prefix.
- Explain how a host decides "is this destination local, or do I send it to my gateway?"
- Know private ranges (RFC 1918), loopback, and link-local.
- Understand IPv6 basics: address format, prefixes, link-local, SLAAC (conceptually).

**Key concepts:** CIDR, subnet mask, default gateway, VLSM, summarization, RFC 1918, IPv6 /64.

**Lab 02: Two subnets and a router.** Two LANs joined by one router: a plain Linux machine
with packet forwarding switched on. Address everything by hand, set default gateways, and make cross-subnet pings work. Then break
the masks and observe what happens.

**Done when**
- [ ] You can subnet a /24 into any requested sizes, on paper, in under 2 minutes.
- [ ] You can explain the exact decision a host makes before sending any IP packet.
- [ ] You can diagnose a wrong-mask or wrong-gateway problem from symptoms alone.

---

## Module 3: Routing Fundamentals (~2 weeks)

**Why:** routing is the core of the discipline. Get this deeply and the protocols
that follow are just automated ways to fill in the routing table.

**Objectives**
- Meet a network operating system: log in over SSH, find your way around its command line,
  and tell the running configuration from the saved one.
- Explain longest-prefix match and how a router chooses among routes.
- Configure static routes and default routes.
- Explain administrative distance and metrics.
- Use traceroute and understand how it works (TTL, ICMP Time Exceeded).
- Recognize and diagnose routing loops, black holes, and asymmetric routing.

**Key concepts:** RIB vs FIB, next hop, connected/static/dynamic routes, TTL, ICMP,
recursive lookup, floating static routes.

**Lab 03: Three-router chain and triangle.** Pure static routing across 3–4 routers
running a network OS (cEOS in the labs). Then introduce a loop on purpose and watch TTL
expire in a packet capture.

**Done when**
- [ ] Given a routing table and a destination IP, you can name the next hop instantly.
- [ ] You can build full reachability across 4 routers using only static routes.
- [ ] You can explain why static routing doesn't scale, which sets up Module 4.

---

## Module 4: Dynamic Routing with OSPF (~2–3 weeks)

**Why:** OSPF is the most common interior routing protocol (inside one organization).
It's your first distributed protocol, and the parallel to distributed systems is close.

**Objectives**
- Explain link-state routing: every router builds the same map, then runs Dijkstra.
- Describe neighbor discovery and adjacency formation (Hello, DBD, LSR/LSU, states).
- Configure single-area and multi-area OSPF.
- Manipulate path selection with interface cost.
- Observe convergence after a link failure.

**Key concepts:** link-state vs distance-vector, LSDB, LSA types, DR/BDR, areas,
area 0, router ID, passive interfaces, ECMP.

**Lab 04: OSPF square/mesh.** 4–5 routers (cEOS), plus one FRR router to show that two
different implementations speak the same protocol. Bring up OSPF, verify neighbors and the
LSDB, change costs to steer traffic, cut links, and time convergence. Then a second
part: split into multiple areas.

**Done when**
- [ ] You can troubleshoot a stuck adjacency (mismatched timers, MTU, area, or mask).
- [ ] You can predict the path traffic will take from the link costs.
- [ ] You can explain why areas exist.

---

## Module 5: Switching in Depth (~2 weeks)

**Why:** enterprise and campus networks are mostly switching. VLANs are everywhere,
including in data centers and the cloud.

**Objectives**
- Segment networks with VLANs; configure access and trunk (802.1Q) ports.
- Route between VLANs (router-on-a-stick and SVIs/L3 switch).
- Explain why L2 loops are catastrophic and how Spanning Tree prevents them.
- Bundle links with LACP for bandwidth and redundancy.
- Pair two switches so a host can connect to both at once (multi-chassis link aggregation,
  called MLAG or vPC depending on the vendor).

**Key concepts:** VLAN tagging, native VLAN, trunk, inter-VLAN routing, STP/RSTP root
election and port roles, broadcast storms, LAG/LACP, multi-chassis LAG.

**Lab 05: Campus switching.** Switches (cEOS) with hosts in several VLANs, trunks between
switches, inter-VLAN routing, a redundant link with STP, a LACP bundle, and a switch pair
with multi-chassis LAG.

**Done when**
- [ ] You can explain exactly what bytes a VLAN tag adds and where.
- [ ] You can identify which port STP will block, and why.
- [ ] You can explain why "it pings in VLAN 10 but not VLAN 20" happens and fix it.

---

## Module 6: Transport & Network Services (~2 weeks)

**Why:** this is where networking meets the applications you've been writing. These
services are behind a huge share of real-world incidents.

**Objectives**
- Explain TCP (handshake, sequence numbers, windows, teardown) vs UDP.
- Understand DHCP (DORA), DNS resolution, and NAT/PAT.
- Write ACLs / firewall rules (stateless vs stateful).
- Understand MTU, fragmentation, and Path MTU discovery problems.

**Key concepts:** ports and sockets, 3-way handshake, DHCP relay, recursive vs
authoritative DNS, SNAT/DNAT, conntrack, stateful firewall.

**Lab 06: A small office network.** A DHCP server, DNS server, NAT edge router to a
simulated "internet", and a firewall policy. Break DNS and see how the failure looks to users.

**Done when**
- [ ] You can read a TCP handshake and teardown in Wireshark and explain every flag.
- [ ] You can trace a packet through NAT and explain the translation table entry.
- [ ] You can systematically answer "it's slow / it doesn't connect": is it DNS, routing, a firewall, or the app?

---

## Module 7: BGP (~3–4 weeks)

**Why:** BGP runs the internet and most modern data centers. It's policy-driven
routing: less about shortest paths and more about business rules.

**Objectives**
- Explain autonomous systems and why the internet needs a path-vector protocol.
- Configure eBGP and iBGP sessions; understand the iBGP full-mesh rule and route reflectors.
- Explain the BGP best-path selection algorithm and key attributes
  (AS_PATH, LOCAL_PREF, MED, NEXT_HOP, communities).
- Write route policy: prefix lists, route maps, and filtering inbound and outbound.
- Understand route leaks and hijacks, and why filtering matters (RPKI concept).

**Key concepts:** ASN, peering vs transit, session states, NLRI, best-path, next-hop-self,
route reflector, communities, multihoming.

**Lab 07: Mini-internet.** Two "ISPs", one customer multihomed to both, and a transit
provider. Use policy to prefer one ISP, fail over to the other, and cause (then
prevent) a route leak.

**Done when**
- [ ] You can bring up a BGP session and debug why one isn't establishing.
- [ ] You can make traffic prefer a path both inbound and outbound, and explain the asymmetry.
- [ ] You can explain a real-world BGP outage write-up (e.g., a public route-leak post-mortem).

---

## Module 8: Data Center Fabrics (~3 weeks)

**Why:** this is modern network design, and where the jobs and the automation are.

**Objectives**
- Explain Clos / leaf-spine architecture and why it replaced the 3-tier design.
- Build a BGP (or OSPF) underlay with ECMP.
- Explain overlays: VXLAN encapsulation and why we need them.
- Configure EVPN as the control plane for VXLAN (L2 and L3 services).

**Key concepts:** east-west traffic, ECMP, unnumbered interfaces, VTEP, VNI, EVPN route
types 2 and 5, anycast gateway, multi-tenancy (VRFs).

**Lab 08: 2-spine / 4-leaf fabric.** cEOS switches. Underlay first, then an EVPN/VXLAN
overlay with hosts in the same L2 segment across different leaves. Finish by swapping one
leaf for a second vendor's OS (SR Linux) to see that the standards interoperate and where
the configuration differs.

**Done when**
- [ ] You can draw a VXLAN packet's full encapsulation.
- [ ] You can explain how a leaf learns where a remote MAC lives (EVPN type 2).
- [ ] You can add a new leaf to the fabric without breaking existing traffic.

---

## Module 9: Network Automation & Observability (~3–4 weeks)

**Why:** this is where your software background is a strong advantage. Modern teams
manage networks as code.

**Objectives**
- Understand data models (YANG, OpenConfig) and management APIs (NETCONF, gNMI, and vendor
  JSON APIs such as EOS eAPI).
- Automate configuration with Python (Nornir) and Ansible.
- Template configs (Jinja2) from a source of truth (YAML, a tool like NetBox, or a design
  generator like Arista AVD).
- Collect streaming telemetry (gNMI → time-series DB → dashboard).
- Validate changes before deployment (pre/post checks, CI pipelines for network changes).

**Key concepts:** declarative vs imperative config, idempotency, source of truth,
config drift, streaming telemetry vs SNMP polling, intent-based validation.

**Lab 09: Automate Module 8.** Rebuild the fabric entirely from code. Generate the
configs from a YAML data model, push them via gNMI/Ansible, verify state automatically,
and run it in a CI-style pipeline. Add a telemetry stack (e.g., gnmic + Prometheus + Grafana).

**Done when**
- [ ] You can destroy and fully rebuild a configured fabric with one command.
- [ ] A bad change gets caught by your validation before it reaches the network.
- [ ] You can show interface counters and BGP state on a live dashboard.

---

## Module 10: Capstone (~3–4 weeks)

Design and build a realistic network from a written requirements brief:
multi-site (HQ, branch, data center), with OSPF inside sites, BGP between them and to
two upstream ISPs, VLAN segmentation, NAT and firewalling at the edge, and everything
deployed and validated through automation. Write a design document justifying your
choices, and a runbook for three failure scenarios.

**Done when**
- [ ] Someone else could read your design doc and rebuild the network.
- [ ] You can inject a failure and fix it using only your runbook and your tools.

---

## Branches (after Module 6, or once you know your direction)

| Branch | Good for | Topics |
|---|---|---|
| **Cloud networking** | Cloud/platform roles | AWS/Azure VPCs, transit gateways, hybrid VPN/BGP to on-prem, Kubernetes networking (CNI) |
| **Network security** | Security-leaning roles | Firewalls, IPsec/WireGuard VPNs, segmentation, 802.1X |
| **Service provider** | ISP/carrier roles | MPLS, segment routing, L3VPN, IS-IS |
| **Certification** | Getting hired | CCNA (aligns with Modules 1–6), then a vendor track such as [Arista ACE](https://www.arista.com/en/support/training/ace-certification) or Juniper JNCIA |

---

## Lab platforms

The concepts in this curriculum are vendor-neutral. The labs still need *some* real network
operating system, so from Module 3 on they use **Arista cEOS** as the worked example: it's
free for lab use, runs as a lightweight container, uses the industry-standard command-line
style (very close to Cisco's), and has a strong API for the automation modules. Where another
vendor does something differently in a way that matters, the guide says so.

| Image | Use for | Notes |
|---|---|---|
| Linux (`nicolaka/netshoot`) | Hosts everywhere; the whole of Modules 0–2, including Module 2's router | netshoot comes with tcpdump, curl, dig, iperf, etc. Downloads automatically |
| Arista cEOS (`ceos`) | The example network OS: routers and switches from Module 3 on | Manual download, free Arista account ([setup](SETUP.md#arista-ceos-manual-needed-from-module-3)) |
| FRRouting (`quay.io/frrouting/frr`) | A second routing implementation for comparison (Modules 4, 7) | Free, lightweight, Cisco-like CLI (`vtysh`). Downloads automatically |
| Nokia SR Linux (`ghcr.io/nokia/srlinux`) | A second vendor's OS for comparison (Module 8) | Downloads automatically. Model-driven, excellent gNMI support |

---

## Recommended resources

- **containerlab docs and lab examples**: containerlab.dev
- **Jeremy's IT Lab**: free full CCNA video course (YouTube); excellent for Modules 1–6
- **Practical Networking** (practicalnetworking.net): clear explanations, great subnetting practice
- *Computer Networking: A Top-Down Approach* (Kurose & Ross): the classic textbook for theory
- **FRRouting docs**: docs.frrouting.org
- **ipSpace.net** (Ivan Pepelnjak): in-depth articles on routing, DC design, and automation
- *Network Programmability and Automation* (O'Reilly, 2nd ed.): for Module 9
- **Arista EOS user manual**: arista.com/en/um-eos, the reference for every command used in the labs
- **Arista Validated Designs (AVD)**: avd.arista.com, data-center fabrics generated from YAML (Module 9)
- **Nokia SR Linux learn site**: learn.srlinux.dev, free DC/EVPN/automation tutorials built on containerlab
