// writtenBy('Closegamer', 2026)
// DeepSeek peak bundle for DeepSeek Harness (dsh).
// Adds the current Beijing price window to model context and registers the
// deepseek-peak skill, so one bundle entry installs both.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { status } from "./peak.mjs"

const dir = path.dirname(fileURLToPath(import.meta.url))
const BEIJING_OFFSET = 8 * 60 * 60 * 1000
const BEIJING_TZ_OFFSET = -480
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function hm(date, utc) {
  const h = utc ? date.getUTCHours() : date.getHours()
  const m = utc ? date.getUTCMinutes() : date.getMinutes()
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

function edgeLabel(edge) {
  if (!edge) return "unknown"
  const bj = new Date(edge.getTime() + BEIJING_OFFSET)
  const beijing = `${hm(bj, true)} ${DAYS[bj.getUTCDay()]} Beijing`
  if (edge.getTimezoneOffset() === BEIJING_TZ_OFFSET) return beijing
  return `${beijing}, ${hm(edge, false)} ${DAYS[edge.getDay()]} local`
}

// Stable for one price window: it changes only at an edge, so the dynamic
// context is not rewritten on every turn.
export function windowText(now) {
  const s = status(now)
  const edge = edgeLabel(s.edge)
  return s.peak
    ? `🔴 Discount OFF (peak pricing, full token price, 2x off-peak). Next edge ${edge}.`
    : `🟢 Discount ON (off-peak pricing, half token price). Next edge ${edge}.`
}

function readSkill() {
  const file = path.join(dir, "SKILL.md")
  const raw = fs.readFileSync(file, "utf8")
  const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
  return body.replaceAll("<skill folder>", dir)
}

export const name = "deepseek-peak"
export const inject = ["skills", "systemPrompt"]

export function apply(ctx) {
  ctx.systemPrompt.section({
    name: "deepseek-peak-instructions",
    order: 950,
    text: "DeepSeek token prices depend on the Beijing time window: off-peak is half price, peak is full price. The runtime context deepseek-peak carries the current status and the next edge and is refreshed when the window changes. For every user prompt, including follow-ups, start your answer with that status line (🟢 Discount ON or 🔴 Discount OFF) and the next edge in one short line, then answer. During peak, warn before a long or expensive task.",
  })

  ctx.systemPrompt.context({
    name: "deepseek-peak",
    order: 950,
    required: true,
    text: () => windowText(new Date()),
  })

  ctx.skills.register({
    name: "deepseek-peak",
    description:
      "Check the Beijing peak price window for DeepSeek tokens. Peak means full price, off-peak is half price. Use when the user asks about token cost, pricing, peak or off-peak hours, the cheapest time to run, or before starting a long or expensive task.",
    source: "bundled",
    resourceBase: { kind: "directory", path: dir },
    content: readSkill(),
  })
}
