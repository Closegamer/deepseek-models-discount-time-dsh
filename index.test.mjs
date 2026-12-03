import assert from "node:assert/strict"
import { test } from "node:test"
import { apply, windowText } from "./index.mjs"

test("windowText marks off-peak and peak windows", () => {
  const off = windowText(new Date("2026-12-03T00:00:00Z")) // Beijing Thu 08:00
  assert.match(off, /^🟢 Discount ON/)
  assert.match(off, /Next edge 09:00 Thu Beijing/)

  const peak = windowText(new Date("2026-12-03T02:00:00Z")) // Beijing Thu 10:00
  assert.match(peak, /^🔴 Discount OFF/)
  assert.match(peak, /Next edge 12:00 Thu Beijing/)
})

test("apply registers the status context and the skill", () => {
  const sections = []
  const contexts = []
  const skills = []
  apply({
    systemPrompt: {
      section: (value) => sections.push(value),
      context: (value) => contexts.push(value),
    },
    skills: {
      register: (value) => skills.push(value),
    },
  })

  assert.equal(sections[0].name, "deepseek-peak-instructions")
  assert.match(contexts[0].text(), /Discount (ON|OFF)/)
  assert.equal(skills[0].name, "deepseek-peak")
  assert.match(skills[0].content, /peak\.mjs/)
  assert.doesNotMatch(skills[0].content, /^---/)
})
