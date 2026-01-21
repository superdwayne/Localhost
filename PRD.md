# PRD: SSH Connections & Expanded Port Range

## Introduction

Extend Localhost Gallery to surface active outbound SSH connections alongside local services, and expand port detection from the current limited ranges to the full 3000-9000 range. SSH connections will appear in the same gallery view with a distinct visual style, showing rich metadata including connection duration, tunnel mappings, and remote host information. Users can view and disconnect SSH sessions.

## Goals

- Detect and display all active outbound SSH connections with full metadata
- Expand port scanning to cover the entire 3000-9000 range
- Maintain gallery performance despite larger scan range
- Provide distinct visual treatment for SSH connections while preserving gallery cohesion
- Enable users to disconnect SSH sessions safely

## User Stories

### US-001: Expand port scanning range to 3000-9000
**Description:** As a developer, I want to see all services running on ports 3000-9000 so I don't miss any running processes.

**Acceptance Criteria:**
- [ ] Update port scanning in `/lib/ports.ts` to cover range 3000-9000
- [ ] Maintain existing framework detection logic and blocklist filtering
- [ ] API response includes all detected ports in expanded range
- [ ] Typecheck passes

---

### US-002: Define SSH connection types and schemas
**Description:** As a developer, I need TypeScript types for SSH connections to ensure type safety across the app.

**Acceptance Criteria:**
- [ ] Create `/lib/ssh.ts` with `SSHConnection` interface containing: pid, remoteHost, remoteUser, localPort, remotePort, tunnels, startTime, uptime, command
- [ ] Create `SSHTunnel` interface for port forward mappings (localPort, remoteHost, remotePort, direction: 'local' | 'remote')
- [ ] Add Zod schema for API response validation
- [ ] Export types for use in components and hooks
- [ ] Typecheck passes

---

### US-003: Add SSH connection detection function
**Description:** As a developer, I need backend logic to detect active outbound SSH connections so they can be surfaced in the UI.

**Acceptance Criteria:**
- [ ] Create `scanSSHConnections()` function in `/lib/ssh.ts`
- [ ] Detect outbound SSH using `ps aux | grep ssh` combined with `lsof` for connection details
- [ ] Extract: PID, remote host, remote user, local/remote port mappings
- [ ] Parse `-L` and `-R` flags from command for tunnel detection
- [ ] Calculate connection start time and uptime
- [ ] Filter out SSH agent, sshd, and other non-connection SSH processes
- [ ] Return array of `SSHConnection` typed objects
- [ ] Typecheck passes

---

### US-004: Create SSH connections API endpoint
**Description:** As a developer, I need an API endpoint to fetch SSH connections so the frontend can display them.

**Acceptance Criteria:**
- [ ] Create `GET /api/ssh` route in `/app/api/ssh/route.ts`
- [ ] Returns JSON array of SSH connections using `scanSSHConnections()`
- [ ] Handles errors gracefully with appropriate status codes
- [ ] Response matches Zod schema
- [ ] Typecheck passes

---

### US-005: Add SSH disconnect API endpoint
**Description:** As a user, I want to disconnect SSH sessions from the dashboard so I can manage my connections.

**Acceptance Criteria:**
- [ ] Create `POST /api/ssh/disconnect` route in `/app/api/ssh/disconnect/route.ts`
- [ ] Accepts `{ pid: number }` in request body
- [ ] Validates PID belongs to an SSH process before killing
- [ ] Uses SIGTERM for graceful disconnect
- [ ] Returns success/failure status with appropriate status codes
- [ ] Typecheck passes

---

### US-006: Create useSSH React Query hook
**Description:** As a developer, I need a React hook to fetch and cache SSH connection data with auto-refresh.

**Acceptance Criteria:**
- [ ] Create `useSSHQuery` hook in `/lib/hooks/use-ssh.ts`
- [ ] Fetches from `/api/ssh` endpoint
- [ ] Auto-refreshes every 5 seconds (matching ports refresh interval)
- [ ] Exports loading, error, and data states
- [ ] Create `useDisconnectSSH` mutation hook for disconnect action
- [ ] Typecheck passes

---

### US-007: Add SSH category to type system
**Description:** As a developer, I need SSH to be a recognized category so it integrates with existing filtering.

**Acceptance Criteria:**
- [ ] Add "ssh" to `ServiceCategory` type in `/lib/ports-client.ts`
- [ ] Add SSH category config to `CATEGORY_CONFIG` in `/app/page.tsx` with violet/purple color
- [ ] Typecheck passes

---

### US-008: Create SSH connection card component
**Description:** As a user, I want SSH connections displayed as gallery cards with distinct styling.

**Acceptance Criteria:**
- [ ] Create `/components/ssh-card.tsx` component
- [ ] Display remote host and user prominently (user@host format)
- [ ] Show connection uptime with live updating display
- [ ] Use distinct visual style: violet/purple color theme, terminal/SSH icon
- [ ] Maintain gallery card aspect ratio and layout patterns from ServiceCard
- [ ] Include "Disconnect" action button styled with `bg-destructive`
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-009: Display tunnel information on SSH cards
**Description:** As a user, I want to see port forward/tunnel details on SSH cards.

**Acceptance Criteria:**
- [ ] Show tunnel count badge on card if tunnels exist
- [ ] Expandable details panel lists all tunnels with local:remote mappings
- [ ] Indicate tunnel direction with arrow icon (→ for local forward, ← for remote forward)
- [ ] Styled consistently with ServiceCard details panel
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-010: Add SSH metadata display
**Description:** As a user, I want to see detailed SSH metadata in the expandable panel.

**Acceptance Criteria:**
- [ ] Show remote IP address in details panel
- [ ] Display connection duration in human-readable format (e.g., "2h 15m")
- [ ] Show full SSH command in expandable details
- [ ] Include PID for reference
- [ ] Metadata styling matches ServiceCard details panel
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-011: Handle SSH disconnect with confirmation
**Description:** As a user, I want a confirmation before disconnecting SSH so I don't accidentally drop connections.

**Acceptance Criteria:**
- [ ] Disconnect button triggers existing `ConfirmModal` component
- [ ] Modal shows "Disconnect from {user}@{host}?" message
- [ ] Warns about active tunnels count if tunnels are present
- [ ] Success triggers refetch of SSH connections
- [ ] Shows toast notification on disconnect success/failure
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

### US-012: Integrate SSH cards into gallery view
**Description:** As a user, I want SSH connections mixed into the main gallery alongside services.

**Acceptance Criteria:**
- [ ] Modify `DashboardContent` to fetch both ports and SSH connections
- [ ] Combine items into unified gallery (SSH cards interspersed with service cards)
- [ ] Add "SSH" option to category filter chips
- [ ] Category filter chip shows SSH connection count
- [ ] Filtering by SSH shows only SSH cards
- [ ] "All" filter includes SSH connections
- [ ] Empty state handles case of no SSH connections gracefully
- [ ] Typecheck passes
- [ ] Verify changes work in browser

---

## Non-Goals

- **Inbound SSH connections** — Not detecting who's connected to this machine
- **SSH key management** — No adding/removing/managing SSH keys
- **Quick-connect or saved hosts** — No storing connection presets for reconnection
- **SSH config parsing** — Not reading ~/.ssh/config for host aliases
- **Connection health monitoring** — No ping/latency metrics or reconnect detection
- **Remote command execution** — No running commands over existing connections
- **SFTP/SCP transfers** — Not monitoring file transfers

## Technical Considerations

### Port Scanning Performance
- Scanning 6000 ports could be slow with individual checks
- Use `lsof -i :3000-9000 | grep LISTEN` for efficient range scanning
- Maintain blocklist filtering for system processes

### SSH Detection Strategy
```bash
# Find SSH client processes (not sshd, ssh-agent, etc.)
ps aux | grep -E 'ssh\s+-' | grep -v grep

# Get connection details for a PID
lsof -p <PID> | grep -E 'IPv[46]'
```

### Tunnel Parsing
- Parse `-L localport:remotehost:remoteport` for local forwards
- Parse `-R remoteport:localhost:localport` for remote forwards
- Multiple tunnels may exist per connection

### Visual Distinction for SSH Cards
- Use violet/purple color scheme (`#8b5cf6`) to differentiate from services
- Terminal icon (from lucide-react) instead of framework logos
- Connection line or network visualization element
- "SSH" category badge with distinct styling

### Reusable Patterns
- Leverage existing `ServiceCard` layout and animation patterns
- Reuse `ConfirmModal` and toast notification system
- Follow existing category filtering infrastructure
- Use same React Query patterns as `usePortsQuery`
