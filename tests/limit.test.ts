import { afterEach, beforeEach, describe, expect, test } from "bun:test"

import { POST } from "../api/enrich"
import { enrich, resetEnrich } from "../server/enrich"
import { INSTANCE_TWITCH_CALLS, spender, tooMany, VISITOR_CALLS, resetLimits } from "../server/limit"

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

/** A stub of Twitch and the emote providers that counts the calls made. */
function stub() {
  const calls = { twitch: 0, other: 0 }
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url)
    if (u.startsWith("https://id.twitch.tv/")) return Response.json({ access_token: "t", expires_in: 3600 })
    if (u.includes("api.twitch.tv")) {
      calls.twitch++
      return Response.json({ data: [] })
    }
    calls.other++
    if (u.includes("7tv.io/v3/users/twitch/")) return Response.json({ emote_set: { id: "a", emotes: [] }, user: { emote_sets: ids(6, 0).map((i) => ({ id: u + i })) } })
    if (init?.method === "HEAD") return new Response(null, { status: 404 })
    return Response.json({})
  }) as unknown as typeof fetch
  return calls
}

const keys = { TWITCH_CLIENT_ID: "id", TWITCH_CLIENT_SECRET: "secret" }

describe("API limits", () => {
  test("the heaviest first visit, cache cold, fits in one visitor's budget", async () => {
    const calls = stub()
    const emotes = ids(300, 5_000_000)
    await enrich({ channels: ids(500, 1_000_000), games: ids(400, 1_000_000).map((g) => "game " + g), vods: ids(1000, 1_000_000), emoteChannels: emotes.slice(0, 30), badges: true, badgeChannels: ids(40, 6_000_000) }, keys)
    for (let i = 30; i < 300; i += 30) await enrich({ emoteChannels: emotes.slice(i, i + 30) }, keys)
    expect(calls.twitch).toBeLessThanOrEqual(VISITOR_CALLS.twitch)
    expect(calls.other).toBeLessThanOrEqual(VISITOR_CALLS.other)
  })

  test("a script from one address gets 429 after 40 requests and spends at most its Twitch budget", async () => {
    const calls = stub()
    process.env.TWITCH_CLIENT_ID = "id"
    process.env.TWITCH_CLIENT_SECRET = "secret"
    const statuses: number[] = []
    for (let k = 0; k < 60; k++) {
      const body = JSON.stringify({ channels: ids(500, 10_000_000 + k * 1000), games: ids(400, 10_000_000 + k * 1000).map((g) => "g" + g), vods: ids(1000, 10_000_000 + k * 1000), badges: true, badgeChannels: ids(40, 20_000_000 + k * 100) })
      const r = await POST(new Request("https://twitchretro.7ibo.dev/api/enrich", { method: "POST", body, headers: { "x-forwarded-for": "198.51.100.7" } }))
      statuses.push(r.status)
    }
    expect(statuses.filter((s) => s === 200).length).toBe(40)
    expect(statuses.filter((s) => s === 429).length).toBe(20)
    expect(calls.twitch).toBe(VISITOR_CALLS.twitch)
    expect(VISITOR_CALLS.twitch).toBeLessThan(INSTANCE_TWITCH_CALLS)

    // Another visitor in the same minute is still served.
    const before = calls.twitch
    const r = await POST(new Request("https://twitchretro.7ibo.dev/api/enrich", { method: "POST", body: JSON.stringify({ channels: ["987654321"] }), headers: { "x-forwarded-for": "203.0.113.9" } }))
    expect(r.status).toBe(200)
    expect(calls.twitch - before).toBe(2)
    delete process.env.TWITCH_CLIENT_ID
    delete process.env.TWITCH_CLIENT_SECRET
  })
})

describe("API limits, edge cases", () => {
  const ask = (ip: string, body: object) =>
    POST(new Request("https://twitchretro.7ibo.dev/api/enrich", { method: "POST", body: JSON.stringify(body), headers: { "x-forwarded-for": ip } }))

  test("addresses of one IPv6 /64 share a counter", () => {
    const now = 5_000_000
    const from = (ip: string) => new Request("https://twitchretro.7ibo.dev/api/img", { headers: { "x-forwarded-for": ip } })
    expect(tooMany(from("2001:db8:1:2::1"), "v6", 2, now)).toBeNull()
    expect(tooMany(from("2001:0db8:0001:0002:ffff::9"), "v6", 2, now)).toBeNull()
    expect(tooMany(from("2001:db8:1:2:abcd::"), "v6", 2, now)?.status).toBe(429)
    expect(tooMany(from("2001:db8:1:3::1"), "v6", 2, now)).toBeNull()
  })

  test("flooding the visitor counters does not reset the instance's Twitch cap", () => {
    // Ten minutes ahead: a fresh window, whatever the tests above spent.
    const now = Date.now() + 600_000
    const req = (ip: string) => new Request("https://twitchretro.7ibo.dev/api/enrich", { headers: { "x-forwarded-for": ip } })
    let granted = 0
    for (let v = 0; granted < INSTANCE_TWITCH_CALLS + 10 && v < 10; v++) {
      const spend = spender(req("192.0.2." + v), () => now)
      for (let i = 0; i < VISITOR_CALLS.twitch; i++) if (spend("twitch")) granted++
    }
    expect(granted).toBe(INSTANCE_TWITCH_CALLS)
    for (let i = 0; i < 10_001; i++) tooMany(req("2001:db8:" + (i % 65536).toString(16) + ":" + Math.floor(i / 65536) + "::1"), "flood", 1, now)
    expect(spender(req("192.0.2.200"), () => now)("twitch")).toBe(false)
  })
})

describe("Twitch's own count of the bucket", () => {
  test("below the reserve, search and emotes give way while users still load", async () => {
    const asked: string[] = []
    globalThis.fetch = (async (url: string | URL | Request) => {
      const u = String(url)
      if (u.startsWith("https://id.twitch.tv/")) return Response.json({ access_token: "t", expires_in: 3600 })
      if (u.includes("api.twitch.tv")) {
        asked.push(u.split("/helix/")[1].split("?")[0])
        const headers = { "ratelimit-remaining": "100", "ratelimit-reset": String(Math.floor(Date.now() / 1000) + 30) }
        if (u.includes("/users?")) return Response.json({ data: [{ id: "40000001", login: "a", display_name: "A", profile_image_url: "", broadcaster_type: "", created_at: "" }] }, { headers })
        return Response.json({ data: [] }, { headers })
      }
      return Response.json({})
    }) as unknown as typeof fetch
    await enrich({ games: ["Not A Real Game 39999999"] }, keys)
    asked.length = 0
    const res = await enrich({ channels: ["40000001"], games: ["Not A Real Game 40000001"], emoteChannels: ["40000002"] }, keys)
    expect(res.users["40000001"]?.login).toBe("a")
    expect(asked).toContain("users")
    expect(asked).toContain("games")
    expect(asked).not.toContain("search/categories")
    expect(asked).not.toContain("chat/emotes")
  })
})
