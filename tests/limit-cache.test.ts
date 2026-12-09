import { afterEach, beforeEach, expect, test } from "bun:test"

import { POST } from "../api/enrich"
import { resetEnrich } from "../server/enrich"
import { VISITOR_CALLS, resetLimits } from "../server/limit"

// Bun shares modules across test files: each test starts on a cold instance.
beforeEach(() => {
  resetEnrich()
  resetLimits()
})

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const ids = (n: number, from: number) => Array.from({ length: n }, (_, i) => String(from + i))
const ask = (ip: string, body: object) =>
  POST(new Request("https://twitchretro.7ibo.dev/api/enrich", { method: "POST", body: JSON.stringify(body), headers: { "x-forwarded-for": ip } }))

test("emotes loaded after a visitor's budget is spent are not cached for others", async () => {
    process.env.TWITCH_CLIENT_ID = "id"
    process.env.TWITCH_CLIENT_SECRET = "secret"
    let twitch = 0
    globalThis.fetch = (async (url: string | URL | Request) => {
      const u = String(url)
      if (u.startsWith("https://id.twitch.tv/")) return Response.json({ access_token: "t", expires_in: 3600 })
      if (u.includes("api.twitch.tv")) {
        twitch++
        if (u.includes("chat/emotes?broadcaster_id=")) return Response.json({ data: [{ id: "25", name: "Kappa" }] })
        return Response.json({ data: [] })
      }
      return Response.json({})
    }) as unknown as typeof fetch
    // Spend the whole Twitch budget of one address on fresh VOD ids.
    for (let k = 0; twitch < VISITOR_CALLS.twitch && k < 30; k++) await ask("198.51.100.20", { vods: ids(1000, 30_000_000 + k * 1000), badgeChannels: ids(40, 32_000_000 + k * 100) })
    const spent = await (await ask("198.51.100.20", { emoteChannels: ["31000000"] })).json()
    expect(spent.emotes.channels["31000000"].some((e: { name: string }) => e.name === "Kappa")).toBe(false)
    const fresh = await (await ask("203.0.113.20", { emoteChannels: ["31000000"] })).json()
    expect(fresh.emotes.channels["31000000"].some((e: { name: string }) => e.name === "Kappa")).toBe(true)
    delete process.env.TWITCH_CLIENT_ID
    delete process.env.TWITCH_CLIENT_SECRET
  })

