# Scrolltide UI

**A free Claude skill for dashboards and app screens whose numbers add up.**

Ask an AI for a dashboard and you can tell it was generated at a glance: round numbers everywhere,
a revenue card that doesn't match the chart under it, percentages that sum to 98, grey labels nobody
can read, a chart library's default look, and a table that falls apart on a phone. This skill builds
application screens the way Scrolltide's are built: **a screen is an answer**, dense but quiet, and
every number on it agrees with every other. Then it checks the arithmetic, the contrast and the
keyboard focus with a script.

![The skill's worked screen: a revenue overview with four headline figures and sparklines, daily revenue against the previous period, a channel donut, top products and a table of recent orders](docs/demo.png)
<sub>The worked screen, as the skill's own test renders it. Every figure on it comes from one seeded series.</sub>

## What Claude does with it

1. **Settles what the screen answers** in one sentence, who reads it, and whether the data is real
   or generated.
2. **Generates the data before the layout:** a seeded series with a trend, a weekly rhythm and noise;
   every total computed from its rows; shares rounded so they sum to exactly 100; `Intl` formatting
   and tabular figures throughout.
3. **Builds the screen answer first, detail after:** headline figures with deltas, the trend against
   the previous period, the split, the records. Charts in plain SVG, records in a real sortable table,
   tokens scoped to the screen's root in a light and a dark theme, and loading, empty and error states.
4. **Proves it with `uicheck`:** reads every rendered total and share back off the screen and adds
   them up, then checks contrast, clipped text, keyboard focus and sideways scroll at four widths.

## What's inside

- **A house style** (`house-style.md`), **measured from the 14 published Scrolltide UI screens**:
  the type sizes they actually use, the 91 tokens each one scopes to its root, one accent, charts
  without a library.
- **Patterns, all tested in both themes:** tokens and primitives; data that adds up (a seeded
  generator, largest-remainder shares, formatters); an area chart with a comparison line and a
  keyboard tooltip, a donut, a bar list and a sparkline in plain SVG; a sortable, semantic data table
  that drops columns before it scrolls; an app shell that goes from sidebar to rail to bottom bar with
  container queries; skeleton, empty, error and sample-data states.
- **A worked revenue screen** (`patterns/screen.md`) that uses all of it, with every figure derived
  from one seeded series: revenue is the plotted series' sum, the average order is revenue ÷ orders,
  and the channel split adds up to the dollar.
- **`uicheck`** (`scripts/uicheck.mjs`), a Node + Playwright script. Mark a total with
  `data-total-of`, its parts with `data-part-of` and its percentages with `data-share-of`, and it
  reads the rendered numbers back (compact ones like `$48.2K` included, allowing for the rounding each
  one shows) and fails the screen if they don't add up. It also reads the contrast of every piece of
  text, SVG chart labels and translucent backgrounds included, and walks every focus stop looking
  for a visible ring.

## Install

**Claude Code**

```
/plugin marketplace add scrolltide/ui-skill
/plugin install ui@scrolltide
```

Added another Scrolltide skill already? Skip the first line: every Scrolltide skill shares one marketplace.

**Claude Code, by hand.** Copy `skills/scrolltide-ui` into `~/.claude/skills/`.

**Claude.ai and the desktop app.** Download
[scrolltide-ui.zip](https://github.com/scrolltide/ui-skill/releases/latest/download/scrolltide-ui.zip),
then Customize → Skills → Upload a skill. Code execution needs to be on.

**For the checks**, once per project:

```
npm i -D playwright && npx playwright install chromium
```

## Try it

- *"A revenue dashboard for my store, with sample data until we connect the real numbers."*
- *"Turn this CSV of orders into an admin screen."*
- *"Our analytics page looks generic. Make it feel like a real product."*
- *"A projects list with empty, loading and error states, in light and dark."*

## Other free Scrolltide skills

| Skill | For |
|---|---|
| [AI Studio](https://github.com/scrolltide/ai-studio-skill) | Whole scroll-driven websites, from the source of real Scrolltide builds |
| [Components](https://github.com/scrolltide/components-skill) | Interactive components that feel physical |
| [Shaders](https://github.com/scrolltide/shaders-skill) | Animated WebGL backgrounds as single-file React components |
| [Sections](https://github.com/scrolltide/sections-skill) | Footers, pricing and other sections that drop into any site |

## More screens

The patterns and the worked screen are free. The Scrolltide library also has
[finished app screens](https://www.scrolltide.co/ui?utm_source=github&utm_medium=readme&utm_campaign=ui&utm_content=more)
for finance, commerce, projects, people, property and media, each the full source of a shipped
screen, on the Yearly and Lifetime plans. On those plans the
[Scrolltide MCP](https://www.scrolltide.co/mcp?utm_source=github&utm_medium=readme&utm_campaign=ui&utm_content=more)
lets Claude search them and add one to your project directly; this skill uses it when it's connected.

## Maintaining

```
npm install
npm test        # rebuilds every pattern from the docs, type-checks, bundles, runs uicheck on the screen and the states in both themes, and proves it catches planted faults
npm run pack    # checks the repo, then writes dist/scrolltide-ui.zip
```

## Licence

MIT. Details in [LICENSE](LICENSE).
