// PreToolUse hook: stops Claude from editing files that a build or script generates.
// Exit code 2 blocks the edit and shows the message to Claude; anything else allows it.
import path from 'node:path'

const BLOCKED = [
    [/^dist\//, 'dist/ is build output. Change the source in src/ and run npm run build.'],
    [/^dist-ssr\//, 'dist-ssr/ is build output. Change the source in src/ and run npm run build.'],
    [/^package-lock\.json$/, 'package-lock.json is generated. Change dependencies with npm install.'],
    [/^src\/content\/imageManifest\.json$/, 'imageManifest.json is generated. Add the PNG to images-src/ and run python3 scripts/add-images.py.'],
    [/^public\/images\//, 'public/images/ is generated. Add the PNG to images-src/ and run python3 scripts/add-images.py.'],
]

let input = ''
for await (const chunk of process.stdin) input += chunk

let file
try {
    const data = JSON.parse(input)
    file = data.tool_input?.file_path ?? data.tool_input?.notebook_path
    if (!file) process.exit(0)
    const root = process.env.CLAUDE_PROJECT_DIR || data.cwd || process.cwd()
    file = path.relative(root, path.resolve(root, file)).split(path.sep).join('/')
} catch {
    process.exit(0) // never block on a payload we cannot read
}

if (file.startsWith('..')) process.exit(0) // outside the project
const hit = BLOCKED.find(([re]) => re.test(file))
if (hit) {
    process.stderr.write(`Blocked edit to ${file}: ${hit[1]} (rule in CLAUDE.md, hook in .claude/hooks/block-generated.mjs)\n`)
    process.exit(2)
}
process.exit(0)
