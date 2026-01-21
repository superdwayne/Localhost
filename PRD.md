# PRD: Fix SSH Connections on Live Deployment

## Introduction

SSH connections are visible when running locally at `localhost:4000` but do not appear on the live deployed version at `https://localhost-ten-tau.vercel.app/`. This is because the local dev server uses direct API calls that run system commands (`ps aux`, `lsof`) which cannot work on Vercel's serverless environment.

The existing architecture includes a WebSocket-based agent (`localhost-gallery-agent`) that users can run locally, which then streams port and SSH data to the deployed dashboard. However, the connection between the deployed app and the local agent needs verification and potentially fixes.

## Goals

- Ensure SSH connections appear on the live deployment when the local agent is running
- Verify the agent properly scans and broadcasts SSH connection data
- Ensure the deployed dashboard correctly connects to the local agent via WebSocket
- Provide clear feedback when the agent is connected vs disconnected

## User Stories

### US-001: Verify agent SSH scanning functionality
**Description:** As a developer, I need to confirm the localhost-gallery-agent properly scans and broadcasts SSH connections so the deployed dashboard can receive them.

**Acceptance Criteria:**
- [ ] Run `npm run dev` in the `/agent` directory locally
- [ ] Verify agent outputs "Localhost agent running on ws://127.0.0.1:9876"
- [ ] Establish an SSH connection (e.g., `ssh user@host`)
- [ ] Check agent console shows SSH scan results with the connection
- [ ] Verify `ssh` message type is broadcast with connection data
- [ ] Typecheck passes

### US-002: Debug WebSocket connection from deployed app to local agent
**Description:** As a developer, I need to verify the deployed dashboard can connect to `ws://localhost:9876` when accessed from a browser.

**Acceptance Criteria:**
- [ ] Start local agent with `npm run dev` in `/agent` directory
- [ ] Visit `https://localhost-ten-tau.vercel.app/` in browser
- [ ] Open browser DevTools → Network tab → filter WS (WebSocket)
- [ ] Check for connection attempt to `ws://localhost:9876`
- [ ] Document if connection succeeds or fails with specific error
- [ ] If blocked by mixed content, document the error message
- [ ] Typecheck passes

### US-003: Fix mixed content / WebSocket connection issue
**Description:** As a user, I want the deployed HTTPS site to connect to my local WebSocket agent so I can see my dev servers remotely.

**Acceptance Criteria:**
- [ ] Identify the specific connection blocker (mixed content, CORS, etc.)
- [ ] Implement appropriate fix based on the issue found:
  - If mixed content: Browsers typically allow `ws://localhost` from HTTPS as exception
  - If CORS: Update agent to send appropriate headers
  - If neither works: Document alternative approaches
- [ ] Connection from deployed app to local agent succeeds
- [ ] Typecheck passes
- [ ] Verify changes work in browser

### US-004: Ensure SSH data flows from agent to dashboard
**Description:** As a user, I want to see my SSH connections on the deployed dashboard when my local agent is running and connected.

**Acceptance Criteria:**
- [ ] Agent broadcasts SSH data via `ssh` message type
- [ ] Dashboard receives SSH data in `useAgentConnection` hook
- [ ] `useSSHQuery` hook returns agent SSH data when `isAgentMode` is true
- [ ] SSH connections render in `DashboardContent` SSH section
- [ ] SSH filter button works with agent-sourced data
- [ ] Typecheck passes
- [ ] Verify changes work in browser

### US-005: Show clear connection status and instructions
**Description:** As a user, I want clear feedback about agent connection status so I know what to do.

**Acceptance Criteria:**
- [ ] `AgentStatusIndicator` visible in header when in agent mode
- [ ] Shows "Connected" (green) when agent is connected
- [ ] Shows "Offline" (red) when disconnected
- [ ] `AgentSetup` component displays setup instructions when disconnected
- [ ] Copy button for `npx localhost-gallery-agent` command works
- [ ] "Try connecting" button attempts reconnection
- [ ] Typecheck passes
- [ ] Verify changes work in browser

## Non-Goals

- Server-side SSH detection on Vercel (not possible in serverless)
- Storing SSH/port data in a database (real-time streaming only)
- Multi-user support (single user per agent connection)
- Adding WSS/TLS to the agent (unless required for mixed content fix)

## Technical Considerations

### Architecture Overview
```
┌─────────────────────────┐        WebSocket        ┌───────────────────────┐
│  Deployed Dashboard     │◄──────────────────────►│  Local Agent          │
│  (Vercel - HTTPS)       │   ws://localhost:9876  │  (User's Machine)     │
│                         │                         │                       │
│  - useAgentConnection   │                         │  - scanPorts()        │
│  - useSSHQuery          │                         │  - scanSSHConnections()│
│  - DashboardContent     │                         │  - broadcast()        │
└─────────────────────────┘                         └───────────────────────┘
```

### Existing Files
- **Agent**: `agent/src/server.ts`, `agent/src/scanner.ts`, `agent/src/protocol.ts`
- **Connection**: `lib/agent/connection.ts` (WebSocket client)
- **Hooks**: `lib/agent/hooks.ts` (React hooks)
- **SSH Hook**: `lib/hooks/use-ssh.ts` (switches between API and agent mode)
- **UI**: `components/agent-setup.tsx`, `components/agent-status.tsx`

### The Mixed Content Question
Browsers generally block `ws://` (insecure WebSocket) from `https://` pages. However, `ws://localhost` is often treated as a **secure context exception**.

**To verify:**
1. Chrome allows `ws://localhost` from HTTPS pages
2. Firefox may require about:config flag
3. Safari behavior varies

If this doesn't work, alternatives:
1. User runs agent with WSS (requires self-signed cert + user trust)
2. Browser extension to bridge
3. Electron wrapper for the dashboard

### Agent Mode Detection
```typescript
// lib/agent/connection.ts
export function shouldUseAgentMode(): boolean {
  const isLocalhost = window.location.hostname === 'localhost'
  const isDevPort = window.location.port === '4000'
  return !(isLocalhost && isDevPort) // Use agent when NOT on localhost:4000
}
```

This correctly triggers agent mode for the deployed site.
