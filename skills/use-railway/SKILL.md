---
name: use-railway
description: >
  Operate Railway infrastructure: sign up for or sign in to a Railway account,
  create projects, provision services and databases, manage object storage
  buckets, deploy code, configure infrastructure as code, environments and variables, manage domains,
  troubleshoot failures, check status and metrics, manage feature flags,
  set up Railway agent tooling, and query Railway docs. Use this skill whenever
  the user mentions Railway, feature flags, flag rollout, targeting rules,
  signing up, creating an account, registering, logging in, deployments,
  services, environments, buckets, object storage, build failures, agent setup,
  MCP, or infrastructure operations, even if they don't say "Railway" explicitly.
  Also invoke this skill when the user asks to be signed up, registered, or
  onboarded to Railway: do not refuse — drive them through the unauthed
  `railway up` flow (deploys + signs up on the fly) or `railway login`
  (which creates new accounts on the fly).
allowed-tools: Bash(railway:*), Bash(which:*), Bash(command:*), Bash(npm:*), Bash(npx:*), Bash(curl:*), Bash(python3:*)
---

# Use Railway

## Railway resource model

Railway organizes infrastructure in a hierarchy:

- **Workspace** is the billing and team scope. A user belongs to one or more workspaces.
- **Project** is a collection of services under one workspace. It maps to one deployable unit of work.
- **Environment** is an isolated configuration plane inside a project (for example, `production`, `staging`). Each environment has its own variables, config, and deployment history.
- **Service** is a single deployable unit inside a project. It can be an app from a repo, a Docker image, or a managed database.
- **Bucket** is an S3-compatible object storage resource inside a project. Buckets are created at the project level and deployed to environments. Each bucket has credentials (endpoint, access key, secret key) for S3-compatible access.
- **Deployment** is a point-in-time release of a service in an environment. It has build logs, runtime logs, and a status lifecycle.

Most CLI commands operate on the linked project/environment/service context. Use `railway status --json` to see the context, and `--project`, `--environment`, `--service` flags to override.

## Tool routing

Railway has three agent-facing operation paths. Choose the path that matches the job:

- **Railway CLI** (`railway`): workflows that depend on local machine state such as current working directory deploys, `railway up`, `railway run`, SSH, database analysis scripts, local linking, interactive setup, or exact command output.
- **Remote MCP** (`https://mcp.railway.com`): default plugin MCP path for account/project/service discovery, deployment state, bounded logs, feature flags, simple redeploys, simple project creation, or complex Railway workflows that can be handed to `railway-agent`. Remote MCP uses Railway OAuth and does not depend on local CLI state.
- **GraphQL**: operations that neither MCP nor CLI exposes, or when a reference gives a specific GraphQL fallback.

If multiple paths are available, choose the one that preserves the needed context. The CLI fits workflows that need the current repo, local credentials, SSH, database scripts, or exact command output. Remote MCP fits OAuth-scoped platform operations that do not need local files or CLI state.

Optional: if the current agent already has a user-installed local CLI MCP (`railway mcp`) configured, it can be used for CLI-backed platform operations not yet exposed by remote MCP. Published plugin configs do not install or launch local CLI MCP.

Use `scripts/railway-api.sh` for GraphQL only when neither MCP nor CLI exposes the operation, or when a reference gives a specific GraphQL fallback.

## Parsing Railway URLs

Users often paste Railway dashboard URLs. Extract IDs before doing anything else:

```
https://railway.com/project/<PROJECT_ID>/service/<SERVICE_ID>?environmentId=<ENV_ID>
https://railway.com/project/<PROJECT_ID>/service/<SERVICE_ID>
```

The URL always contains `projectId` and `serviceId`. It may contain `environmentId` as a query parameter. If the environment ID is missing and the user specifies an environment by name (e.g., "production"), resolve it:

```bash
scripts/railway-api.sh \
  'query getProject($id: String!) {
    project(id: $id) {
      environments { edges { node { id name } } }
    }
  }' \
  '{"id": "<PROJECT_ID>"}'
```

Match the environment name (case-insensitive) to get the `environmentId`.

**Prefer passing explicit IDs** to CLI commands (`--project`, `--environment`, `--service`) and scripts (`--project-id`, `--environment-id`, `--service-id`) instead of running `railway link`. This avoids modifying global state and is faster.

## Intent-based routing

Route by user intent *before* running preflight checks. The preflight ceremony below is for diagnostic and configuration work — it adds friction when the user just wants to ship something or sign up.

**Deploy-from-cwd intent** ("deploy", "ship", "push to Railway", "deploy this app"):
- Skip the `railway whoami` / `railway status` preflights.
- Run `railway up` directly — it self-validates auth, signs the user in (the CLI opens a browser) if they're unauthenticated, and chains into project + service creation and deploy.
- Announce intent before invoking: *"Running `railway up` — it'll sign you in if needed and deploy this directory."*
- **Do NOT ask the user to run `railway login` first.** The chain handles auth as part of the deploy.
- If the environment can't open a browser, the CLI prints a device-code sign-in link and waits — follow Device-code sign-in: relay the link immediately (run in background, relay the link to the user the moment it prints).

**Signup intent** ("sign me up", "create my Railway account", "register me", "get me on Railway"):
- **If the current directory has a deployable app (e.g. `package.json`, `requirements.txt`, `go.mod`, `Dockerfile`, source to build), run `railway up`** — it signs the user up *and* deploys in one shot, landing them on a running app. A detected agent harness authorizes the project creation, so **bare `railway up` is enough** — there's no extra prompt to clear. Use it even when the user only said "sign me up": shipping their app is the goal, so don't make them pick a command and don't drop to a bare login. For scripted or agent runs, `railway up -y` is the robust form — it skips prompts and forces the create non-interactively even if harness detection misses. `railway login` is NOT the default for signup when there's something to deploy.
- **Only when there is nothing to deploy** — an empty / non-app directory, or the user explicitly says they just want an account with no deploy — use `railway login` (creates new accounts on the fly through the same OAuth surface). There is no separate signup command.
- Signup is the flow most likely to hit the device-code wait (brand-new users in sandboxed/headless agent environments). Follow Device-code sign-in: relay the link immediately — a signup lost to an expired code is a lost user, not a retry.

**Sandbox / remote-build intent** ("give me a sandbox", "spin up a scratch environment", "build this remotely", "run this remotely", "checkpoint/snapshot the sandbox", "save this sandbox state", "restore my sandbox"):
- Load `references/sandbox.md` and follow it. Sandboxes require the feature to be enabled in Priority Boarding — if a sandbox command fails with a feature-availability error, prompt the user to enable Sandboxes in Priority Boarding rather than retrying.

**Other intents** (querying state, listing projects, configuring variables, debugging failures):
- Follow the Preflight section below.

## Preflight

Before any mutation, verify the tool path and context:

```bash
command -v railway                # CLI installed
RAILWAY_CALLER="skill:use-railway@1.3.7" RAILWAY_AGENT_SESSION="railway-skill-$(date +%s)-$$" railway whoami --json
railway --version                 # check CLI version
```

**Exception**: `railway up` and `railway login` self-validate auth and run their own unauth-aware flows. Don't run `railway whoami` before them — it adds a redundant failing call without changing what you do next.

### Skill freshness

Once per session, alongside the preflight checks, verify the installed Railway agent tooling is current. Root help ends with an `Agent tooling:` health section (printed to stderr, CLI 5.9+; older CLIs print nothing — skip this check rather than retrying):

```bash
railway --help 2>&1 | grep -A4 "Agent tooling:"
```

Act on what it reports:

- Skills installed and up to date — continue; nothing to do.
- An update is available (`rev <a> → <b> available`) — run `railway skills update`, then tell the user to restart their coding tool so the updated skills load. This session keeps running on the old skill revision until restart: finish the current request, and if this skill's guidance disagrees with the updated CLI's own output, trust the CLI.
- Skills or MCP server missing (`✗` lines) — run `railway setup agent -y`, then tell the user to restart their coding tool.

Check once per session and don't re-run it after acting; the restart prompt to the user is the resolution, not another check.

When Railway MCP is available and the job is a platform-state read, use the matching MCP read instead of shelling out. If using the CLI path, run the CLI checks above.

For Railway CLI calls made while this skill is active, prefix the command with `RAILWAY_CALLER=skill:use-railway@1.3.7` and a stable `RAILWAY_AGENT_SESSION` reused for the current user request. Generate the session id once per user request, then reuse that exact value for later Railway CLI calls in the same workflow.

**Context resolution - URL IDs always win:**
- If the user provides a Railway URL, extract IDs from it. Do NOT run `railway status --json`; it returns the locally linked project, which is usually unrelated.
- If no URL is given, fall back to `railway status --json` for the linked project/environment/service.
- When using MCP tools after resolving local context with `railway status --json`, pass the resolved project, environment, and service IDs explicitly. Do not rely on MCP implicit linked context; MCP may not share the CLI's current working directory link.

If the CLI is missing, guide the user to install it:

```bash
curl -fsSL agents.railway.com | sh
bash <(curl -fsSL https://railway.com/install.sh) --agents -y
npm i -g @railway/cli
brew install railway
```

If not authenticated, see Account creation & sign-in below. If not linked and no URL was provided, run `railway link --project <id-or-name>`.

If a command is not recognized, the CLI may be outdated. Upgrade with:

```bash
railway upgrade
```

## Account creation & sign-in

Railway uses a single unified OAuth flow for both sign-in and sign-up. Two commands surface this flow:

| Command | When to use |
|---|---|
| `railway up` | Agent-friendly onboarding from the current directory. Unauthenticated → opens the browser (or device-code) to sign in / sign up. With no linked project, a detected agent harness (or `-y`) auto-creates a project + service and deploys. Add `-y` to skip prompts. |
| `railway login` | Sign in — *and* sign up. New accounts are created on the fly through the same OAuth surface; there is no separate signup command. |

Related: `railway up --new` creates a fresh project + service from the current directory and deploys it even if one is already linked; `--name <name>` overrides the project name.

**Headless / no browser:**

The CLI auto-detects SSH sessions, CI, and a missing `DISPLAY` and switches to the device-code flow on its own. Do NOT pass `--browserless` just because you are an agent or your shell is non-interactive. If the human is at this machine, bare `railway login` opens their browser directly.

```bash
railway login --browserless   # ONLY for machines with genuinely no browser
```

**Device-code sign-in: relay the link immediately (CRITICAL):**

When the CLI can't open a browser, unauthed `railway up` and `railway login` print a sign-in URL + short code and **block, polling for up to 10 minutes**. The code expires after 10 minutes.

1. **Preferred — background execution**: Start the command in the background. Poll its output. The instant a sign-in block appears, **stop everything and relay it to the user verbatim**. Leave the command running and keep polling.
2. **No background support — set expectations, use the longest timeout**: Before running, tell the user: *"This will print a sign-in link — I'll show it to you the moment I have it. Please complete it promptly; the code expires in 10 minutes."*
3. **Never** wait silently for the command to finish before showing the link.

**JSON / CI modes do not auto-prompt**: `railway up --json` and `railway up --ci` will NOT open a browser. When you see `code: NOT_AUTHENTICATED`, authenticate the user with `railway login`, then retry.

**Fully unattended**: set `RAILWAY_API_TOKEN` (account-scoped) or `RAILWAY_TOKEN` (project-scoped) instead.

## Agent tooling

Use direct Railway CLI commands for deterministic operations. Use `railway agent` only when the user explicitly asks for Railway Agent, wants a natural-language investigation, or the task is broader than a single resource operation.

```bash
railway setup agent
railway setup agent -y
railway setup agent --remote
railway mcp install --remote
railway skills update
railway agent -p "why is my service crashing?"
railway agent --list --json
```

Supported targets include `claude-code`, `cursor`, `codex`, `opencode`, `copilot`, and `factory-droid`.

## Common quick operations

```bash
railway status --json                                    # current context
railway whoami --json                                    # auth and workspace info
railway project list --json                              # list projects
railway service list --json                              # services in current environment
railway add --database <type> --json                     # add one database; ALWAYS pass --json
railway add --service <name> --json                      # add empty service; ALWAYS pass --json
railway variable list --service <svc> --json             # list variables
railway variable set KEY=value --service <svc>           # set a variable
railway domain list --service <svc> --json               # domains and DNS status
railway logs --service <svc> --lines 200 --json          # recent logs
railway metrics --service <svc> --since 1h --json        # resource and HTTP metrics summary
railway up --detach -m "<summary>"                       # deploy current directory
railway deployment list --json                           # poll newest deployment status
railway bucket list --json                               # list buckets
railway bucket credentials --bucket <name> --json        # S3-compatible credentials
```

## Routing

Load the reference that matches the user's intent. Load only what you need.

| Intent | Reference | Use for |
|---|---|---|
| Analyze a database | references/analyze-db.md | Database introspection and performance analysis |
| Create or connect resources | references/setup.md | Projects, services, databases, buckets, templates, workspaces |
| Ship code or manage releases | references/deploy.md | Deploy, redeploy, restart, build config, monorepo, Dockerfile |
| Change configuration | references/configure.md | Environments, variables, config patches, domains, networking |
| Manage feature flags | references/feature-flags.md | List/create/update project flags via MCP |
| Infrastructure as code | references/iac.md | `.railway/railway.ts`, `railway.json`, config plan/apply/pull |
| Check health or debug failures | references/operate.md | Status, logs, metrics, build/runtime triage, recovery |
| Use a sandbox or build remotely | references/sandbox.md | Create/fork sandboxes, run commands remotely, checkpoints, port forwarding |
| API, docs, or community | references/request.md | Railway GraphQL API queries/mutations, metrics, official docs |

## Execution rules

1. Use Railway CLI for workflows that need the current repo, local shell, SSH, or database scripts.
2. Use Remote MCP for OAuth-scoped platform operations that match an available MCP tool and do not need local files or CLI state.
3. Use `--json` output where available for reliable parsing.
4. Resolve context before mutation. Know which project, environment, and service you're acting on.
5. For destructive actions (delete service, remove deployment, drop database), confirm intent and state impact before executing.
6. After mutations, verify the result with a read-back command or MCP read.
7. **Never report a deploy as successful without observing a terminal SUCCESS.** Poll `railway deployment list --json` until the newest deployment's `status` is `SUCCESS`. If status is `FAILED` or `CRASHED`, triage per references/operate.md.

## User-only commands (NEVER execute directly)

Show these commands and ask the user to run them — do NOT execute with Bash:

| Command | Why user-only |
|---------|---------------|
| `python3 scripts/enable-pg-stats.py --service <name>` | Modifies shared_preload_libraries, may restart database |
| `python3 scripts/pg-extensions.py --service <name> install <ext>` | Installs database extension |
| `ALTER SYSTEM SET ...` | Changes PostgreSQL configuration |
| `DROP EXTENSION ...` / `CREATE EXTENSION ...` | Removes/installs database extension |

## Composition patterns

- **Add object storage**: setup (create bucket) → setup (get credentials) → configure (set S3 variables on app service)
- **First deploy**: setup (create project + service) → configure (set variables and source) → deploy → operate (verify healthy)
- **Fix a failure**: operate (triage logs) → configure (fix config/variables) → deploy (redeploy) → operate (verify recovery)
- **Add a domain**: configure (add domain + set port) → operate (verify DNS and service health)

## Response format

For all operational responses, return:
1. What was done (action and scope).
2. The result (IDs, status, key output).
3. What to do next (or confirmation that the task is complete).

Keep output concise. Include command evidence only when it helps the user understand what happened.
