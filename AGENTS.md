# Repository instructions

## GitHub and Vercel access

- Use only the connected **GitHub plugin** for remote GitHub operations involving `spicekaravan/spice-karavan-v7`. Use only the connected **Vercel plugin** for remote Vercel operations involving this project. This applies to reads, writes, and verification, including repository and branch checks, pull requests, deployments, and logs.
- Never use the GitHub account, integration, or credentials connected to VS Code. For either service, do not use a CLI, shell command, browser, direct API request, SSH, credential helper, or other connector to reach the service. This includes remote `git` commands such as `clone`, `fetch`, `pull`, `push`, and `ls-remote`.
- Local Git commands that do not contact a remote, such as `git status`, `git diff`, and `git log`, are allowed.
- If the required plugin is unavailable, lacks access, or cannot perform the requested operation, report the specific blocker and pause that remote operation. Continue any independent local work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
