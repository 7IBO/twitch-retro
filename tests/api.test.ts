import { afterEach, beforeEach, describe, expect, test } from "bun:test"

import { fromOtherSite } from "../server/guard"
import { enrich, TwitchUnavailable, resetEnrich } from "../server/enrich"
import { relayImage } from "../server/img"
import { tooMany, resetLimits } from "../server/limit"

// Bun shares modules across test files: each test starts on a cold instance.
beforeEach(() => {
  resetEnrich()
  resetLimits()
})

const req = (headers: Record<string, string>) =>
  new Request("https://twitchretro.7ibo.dev/api/enrich", { method: "POST", headers })

describe("fromOtherSite", () => {
  test("lets the site's own pages and scripts without an origin through", () => {
    expect(fromOtherSite(req({}))).toBe(false)
    expect(fromOtherSite(req({ origin: "https://twitchretro.7ibo.dev" }))).toBe(false)
    expect(fromOtherSite(req({ "sec-fetch-site": "same-origin" }))).toBe(false)
  })

  test("refuses a page on another site", () => {
    expect(fromOtherSite(req({ origin: "https://example.com" }))).toBe(true)
    expect(fromOtherSite(req({ "sec-fetch-site": "cross-site" }))).toBe(true)
    expect(fromOtherSite(req({ origin: "not a url" }))).toBe(true)
  })
})

describe("relayImage", () => {
  test("refuses anything but https images from the four CDNs, without fetching", async () => {
    for (const u of [
      null,
      "nope",
      "http://static-cdn.jtvnw.net/a.png",
      "https://example.com/a.png",
      "https://static-cdn.jtvnw.net.example.com/a.png",
      "https://169.254.169.254/latest/meta-data",
    ]) {
      const r = await relayImage(u)
      expect([400, 403]).toContain(r.status)
    }
  })
})

describe("relayImage, with the CDN stubbed", () => {
  const realFetch = globalThis.fetch
  const serve = (type: string) => {
    globalThis.fetch = (async () => new Response("x", { headers: { "content-type": type } })) as unknown as typeof fetch
  }
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test("relays a raster image with nosniff and no CORS header", async () => {
    serve("image/png")
    const r = await relayImage("https://cdn.betterttv.net/emote/1/1x")
    expect(r.status).toBe(200)
    expect(r.headers.get("x-content-type-options")).toBe("nosniff")
    expect(r.headers.get("access-control-allow-origin")).toBeNull()
  })

  test("never relays an SVG or a page", async () => {
    for (const type of ["image/svg+xml", "text/html", "image/svg+xml; charset=utf-8"]) {
      serve(type)
      expect((await relayImage("https://cdn.7tv.app/emote/1/1x.webp")).status).toBe(404)
    }
  })
})

describe("enrich, when Twitch fails", () => {
  const realFetch = globalThis.fetch
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  const keys = { TWITCH_CLIENT_ID: "id", TWITCH_CLIENT_SECRET: "secret" }

  // First in this file: the token is kept in the module once one is given.
  test("no token with keys set is an outage, not a server without keys", async () => {
    globalThis.fetch = (async () => {
      throw new Error("network down")
    }) as unknown as typeof fetch
    await expect(enrich({ channels: ["123"] }, keys)).rejects.toBeInstanceOf(TwitchUnavailable)
    expect((await enrich({ channels: ["123"] }, {})).twitch).toBe(false)
  })

  test("answers instead of throwing, and does not mark channels as deleted", async () => {
    globalThis.fetch = (async (url: string | URL | Request) => {
      if (String(url).startsWith("https://id.twitch.tv/")) return Response.json({ access_token: "t", expires_in: 3600 })
      throw new Error("network down")
    }) as unknown as typeof fetch
    const res = await enrich({ channels: ["123"], vods: ["456"] }, { TWITCH_CLIENT_ID: "id", TWITCH_CLIENT_SECRET: "secret" })
    expect(res.twitch).toBe(true)
    expect(res.missing).toEqual([])
    expect(res.users).toEqual({})
  })

  test("a failure is not cached: games and badges come back once Twitch does", async () => {
    let up = false
    globalThis.fetch = (async (url: string | URL | Request) => {
      const u = String(url)
      if (u.startsWith("https://id.twitch.tv/")) return Response.json({ access_token: "t", expires_in: 3600 })
      if (!up) throw new Error("network down")
      if (u.includes("/helix/games?")) return Response.json({ data: [{ id: "27471", name: "Minecraft", box_art_url: "https://static-cdn.jtvnw.net/ttv-boxart/27471-{width}x{height}.jpg" }] })
      if (u.includes("/helix/chat/badges/global")) return Response.json({ data: [{ set_id: "vip", versions: [{ id: "1", title: "VIP", image_url_2x: "https://static-cdn.jtvnw.net/badges/v1/x/2" }] }] })
      return Response.json({ data: [] })
    }) as unknown as typeof fetch
    const ask = () => enrich({ games: ["Minecraft"], badges: true }, keys)
    const down = await ask()
    expect(down.games).toEqual({})
    expect(down.badges).toEqual({})
    up = true
    const back = await ask()
    expect(back.games.minecraft?.id).toBe("27471")
    expect(back.badges["vip/1"]?.title).toBe("VIP")
  })
})

describe("tooMany", () => {
  const from = (ip: string) => new Request("https://twitchretro.7ibo.dev/api/enrich", { headers: { "x-forwarded-for": ip } })

  test("lets a visitor through up to the limit, then answers 429 until the minute ends", () => {
    const t = 1_000_000
    for (let i = 0; i < 3; i++) expect(tooMany(from("203.0.113.1"), "test", 3, t)).toBeNull()
    const r = tooMany(from("203.0.113.1"), "test", 3, t + 1000)
    expect(r?.status).toBe(429)
    expect(r?.headers.get("retry-after")).toBe("59")
    expect(tooMany(from("203.0.113.2"), "test", 3, t + 1000)).toBeNull()
    expect(tooMany(from("203.0.113.1"), "test", 3, t + 60_000)).toBeNull()
  })
})
