// Small IPv4 helpers shared by the interactive guide tools.

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))

export function parse(s) {
  const p = String(s).trim().split(".")
  if (p.length !== 4) return null
  const n = p.map((x) => (/^\d{1,3}$/.test(x) ? Number(x) : NaN))
  if (n.some((x) => isNaN(x) || x > 255)) return null
  return ((n[0] << 24) >>> 0) + (n[1] << 16) + (n[2] << 8) + n[3]
}

export const mask = (len) => (len <= 0 ? 0 : (0xffffffff << (32 - len)) >>> 0)
export const net = (ip, len) => (ip & mask(len)) >>> 0
export const fmt = (v) => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255].join(".")
export const inNet = (ip, n, len) => net(ip, len) === net(n, len)
export const bin = (v) => v.toString(2).padStart(32, "0")
export const grp = (s) => s.match(/.{8}/g).join(" ")
export const bcast = (ip, len) => (net(ip, len) | (~mask(len) >>> 0)) >>> 0
export const isPrivate = (ip) =>
  inNet(ip, parse("10.0.0.0"), 8) || inNet(ip, parse("172.16.0.0"), 12) || inNet(ip, parse("192.168.0.0"), 16)
