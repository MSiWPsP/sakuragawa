import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { isIPv4 } from 'node:net'
import { pathToFileURL } from 'node:url'

const privateIP = (address) =>
  isIPv4(address) && /^(?:192\.168|10\.\d+|172\.(?:1[6-9]|2\d|3[01])|127\.0)\./.test(address)
function adapters() {
  return Object.entries(networkInterfaces())
    .flatMap(([name, list]) =>
      list.filter((a) => !a.internal && privateIP(a.address)).map((a) => ({ name, address: a.address })),
    )
    .sort(
      (a, b) =>
        Number(/virtual|WSL|vEthernet|VMware/i.test(a.name)) -
        Number(/virtual|WSL|vEthernet|VMware/i.test(b.name)),
    )
}

export async function host({ address = '127.0.0.1', port = 0 } = {}) {
  if (!privateIP(address)) throw Error('请选择本机的局域网 IPv4 地址。')
  const html = readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8').replace(
    '<head>',
    '<head><meta name="sakura-lan" content="1">',
  )
  const code = randomBytes(16).toString('hex'),
    players = new Map()
  let origin
  const server = createServer({ requestTimeout: 5000, headersTimeout: 5000 }, (req, res) => {
    const reply = (status, body = '', type = 'application/json') => {
      res.writeHead(status, {
        'Content-Type': type + '; charset=utf-8',
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Frame-Options': 'DENY',
      })
      res.end(body)
    }
    if ('http://' + req.headers.host !== origin || !privateIP(req.socket.remoteAddress))
      return reply(403)
    if (req.method === 'GET' && req.url === '/') return reply(200, html, 'text/html')
    if (req.method !== 'POST' || req.url !== '/walk') return reply(404)
    if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json')
      return reply(403)
    if (!(Number(req.headers['content-length']) <= 1024)) return reply(413)
    let body = ''
    req.setEncoding('utf8')
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      let msg
      try {
        msg = JSON.parse(body)
      } catch {
        return reply(400)
      }
      if (msg?.code !== code) return reply(403)
      const { id, x, z, yaw, speed, mode, shade, wave } = msg
      if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id)) return reply(400)
      if (msg.leave === true) {
        players.delete(id)
        return reply(204)
      }
      const region = msg.region ?? 0,
        service = msg.service ?? 0,
        origin = msg.origin ?? 1
      if (
        ![0, 1, 2, 3, 4].includes(origin) ||
        ![0, 3, 4].includes(region) ||
        ![0, 3, 4, -3, -4].includes(service) ||
        (service && (mode !== 'ride' || (service > 0 ? region !== 0 : region !== -service)))
      )
        return reply(400)
      if (
        ![x, z, yaw, speed].every(Number.isFinite) ||
        Math.abs(x) > 45 ||
        Math.abs(z) > 51 ||
        Math.abs(yaw) > 7 ||
        speed < 0 ||
        speed > 7 ||
        !['walk', 'ride', 'sit'].includes(mode)
      )
        return reply(400)
      const now = Date.now()
      for (const [key, p] of players) if (now - p.time > 6500) players.delete(key)
      let self = players.get(id)
      if (!self) {
        if (players.size >= 8) return reply(409)
        const used = new Set(Array.from(players.values(), (p) => p.visit.slot))
        let slot = 0
        while (used.has(slot)) slot++
        self = { visit: { slot }, waveUntil: 0 }
        players.set(id, self)
      }
      if (wave === true && self.waveUntil <= now) self.waveUntil = now + 2300
      self.time = now
      // The first rider sets the clock. A friend boarding the same service
      // joins that train even when the first rider has already left the town.
      if (service && service !== self.visit.service) {
        const other = [...players.values()].find(
          (p) =>
            p !== self &&
            p.visit.service === service &&
            p.visit.origin === origin &&
            now - p.visit.run < (Math.abs(service) === 3 ? 114000 : 122000),
        )
        self.visit.run = other?.visit.run ?? now
      }
      if (!service) self.visit.run = 0
      Object.assign(self.visit, {
        x,
        z,
        yaw,
        speed,
        mode,
        region,
        origin,
        service,
        seated: msg.seated === true,
        shade: shade === true,
      })
      const peers = []
      for (const p of players.values())
        if (p !== self) peers.push({ ...p.visit, wave: p.waveUntil > now })
      reply(
        200,
        JSON.stringify({
          slot: self.visit.slot,
          peers,
          run: self.visit.run,
          elapsed: service ? (now - self.visit.run) / 1000 : 0,
        }),
      )
    })
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, address, resolve))
  origin = `http://${address}:${server.address().port}`
  return { url: origin + '/#' + code, server }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const choices = adapters()
    const address = process.argv[2] || choices[0]?.address
    if (!address) throw Error('未找到局域网地址，请先连接 Wi-Fi 或有线网络。')
    const { url } = await host({ address, port: 5189 })
    console.log(
      '\n  桜川町  /  同行散步  ·  最多 8 人\n\n  房主和朋友都用浏览器打开这条完整链接\n\n  ' +
        url +
        '\n\n  请仅在可信局域网内分享。保持此窗口开启，按 Ctrl+C 结束。\n',
    )
    for (const a of choices)
      if (a.address !== address)
        console.log('  如需改用 ' + a.name + '，停止后运行 node lan.mjs ' + a.address)
  } catch (e) {
    console.error(e.code === 'EADDRINUSE' ? '端口 5189 正在使用，请检查是否已开房。' : e.message)
    process.exitCode = 1
  }
}
