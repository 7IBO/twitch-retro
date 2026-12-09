import { describe, expect, test } from "bun:test"

import { build as generate } from "../scripts/demo/generate"
import { PERSONAS } from "../scripts/demo/personas"
import { build as parse } from "../src/lib/worker"
import { DEMO_PREVIEW } from "../src/lib/demo-preview"

describe("demo exports", () => {
  for (const p of PERSONAS) {
    test(`${p.lang}: the same seed writes the same bytes`, () => {
      expect(Buffer.from(generate(p).zip).equals(Buffer.from(generate(p).zip))).toBe(true)
    })

    test(`${p.lang}: the real parser reads it`, () => {
      const data = parse(generate(p).zip, () => {})
      const minutes = data.watch.reduce((a, w) => a + w.min, 0)
      expect(Math.round(minutes / 60)).toBe(DEMO_PREVIEW[p.lang].hours)
      expect(data.channels.length).toBe(p.watches.length)
      expect(data.chat.length).toBeGreaterThan(1000)
      expect(data.follows.length).toBeGreaterThan(10)
      expect(data.subs.length).toBeGreaterThan(10)
      expect(data.broadcast.length).toBeGreaterThan(0)
      expect(data.user.login).toBe(p.login)
    })
  }

  test("the archives in public/demo are the ones the script writes", async () => {
    for (const p of PERSONAS) {
      const onDisk = Buffer.from(await Bun.file(`public/demo/${p.lang}.zip`).arrayBuffer())
      expect(onDisk.equals(Buffer.from(generate(p).zip))).toBe(true)
    }
  })
})
