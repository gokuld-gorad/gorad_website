# Claude plugins and skills: what we use for gorad.in

Reviewed 2026-12-01. The full directory (3,792 plugins) is in [claude-plugins-all.csv](claude-plugins-all.csv), sorted by who reviewed it: 94 reviewed by Anthropic, 394 by a partner, 3,304 not reviewed.

How each one was checked: read the plugin manifest, `hooks.json`, `.mcp.json`, every script, and the skill text for instructions that run commands, call the network or send data elsewhere.

## Installed (user level, `~/.claude/skills/`)

Each was copied as plain text, without its plugin's connectors. A `SOURCE.txt` beside each records the repository, commit and license.

| Skill | From | What it does | Safety |
|---|---|---|---|
| hallmark | nutlope/hallmark (MIT) | Design rules; `audit <path>` lists design problems | Skill only, no hook. Scripts read files; `--render` opens Chrome, `--before` writes `.hallmark/`; image and photo steps use the network. Use only when named. |
| plain-language | surendranb/writing-skills (MIT) | Clear, short public writing | Text only |
| de-ai | surendranb/writing-skills (MIT) | Removes patterns that read as AI-written | Text only |
| accessibility-review | anthropics/knowledge-work-plugins, design (Apache-2.0) | WCAG 2.1 AA audit checklist and report | Text only; connectors not installed |
| ux-copy | same, design | Buttons, errors, empty states, CTAs | Text only; connectors not installed |
| seo-audit | same, marketing | On-page and technical SEO audit | Text only; works without Ahrefs/Semrush |

## In the project (`.claude/`)

- `CLAUDE.md`: claim rules, sources of truth, working rules.
- Hook `block-generated.mjs`: blocks edits to build output and generated files.
- `/page-check` skill and `claims-reviewer` subagent.

## Reviewed and not installed

| Plugin | Why not |
|---|---|
| claude-code-setup (Anthropic) | Read-only, no hooks. Already run once; nothing to keep installed. |
| claude-md-management (Anthropic) | Safe (text only; edits CLAUDE.md after approval). Not needed yet; add when CLAUDE.md grows. |
| frontend-design (Anthropic) | Safe, but it asks for "aesthetic risk", which works against the calm design brief. |
| Design, Marketing (Anthropic, full plugins) | Install up to 13 remote connectors (Slack, Figma, HubSpot, Ahrefs, Notion, ...). The useful skills were copied instead. |
| Brand Voice (partner) | Six remote connectors (Notion, Box, Gong, ...); the claim rules in CLAUDE.md already cover voice. |
| Security Guidance (Anthropic) | Hooks on every prompt and edit, installs a Python SDK at session start, sends diffs for LLM review. Heavy for a static site. |
| hookify (Anthropic) | Hooks on every tool call; the one rule we need is already a hook. |
| code-review, pr-review-toolkit, commit-commands (Anthropic) | Built-in `/code-review` covers this; the commit commands can push, which conflicts with "do not push unless asked". |
| playwright (partner) | The built-in browser already previews and checks pages. |
| SearchAtlas, Adspirer, Leadfeeder, Wix, Lovable, Unbounce, ... | Need accounts with outside services or replace the site builder. |
| Impeccable, taste-skill | Push towards new visual styles. |
| ponytail, Agent Reach, elephant-goldfish, agent-recall, Agent Archive | Not useful for the site, or send data to outside services. |
| unslop | Source repository not found; not reviewed. |

## Worth a separate look (not for the website)

- **Claude for Manufacturing** (Anthropic): plant skills for NCR/8D, OEE reports, breakdown diagnosis and quoting. Its only connector is a local Autodesk Fusion server (127.0.0.1). Relevant to the Gorad product team, not to this repository.
