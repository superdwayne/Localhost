// Port scanning logic for the localhost agent
// Extracted from the web app's lib/ports.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import { z } from 'zod';
import { PortInfoSchema, SSHConnectionArraySchema, } from './protocol.js';
const execAsync = promisify(exec);
// Common dev ports to scan
const TARGET_PORTS = [
    // 3000-3010
    3000, 3001, 3002, 3003, 3004, 3005, 3006, 3007, 3008, 3009, 3010,
    // 4000-4010
    4000, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010,
    // 5000-5010
    5000, 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010,
    // Specific ports
    5173, 5174, 8000, 8080, 8888, 8443, 9000, 9090,
];
// Detect what's running based on command - returns name, type, and category
function detectFramework(command, fullCommand) {
    const cmd = (fullCommand || command).toLowerCase();
    // === FRONTEND FRAMEWORKS ===
    // Next.js (fullstack but primarily frontend)
    if (cmd.includes('next') || cmd.includes('.next')) {
        if (cmd.includes('dev'))
            return { name: 'Next.js', type: 'Development Server', category: 'frontend' };
        if (cmd.includes('start'))
            return { name: 'Next.js', type: 'Production Server', category: 'frontend' };
        return { name: 'Next.js', type: 'Server', category: 'frontend' };
    }
    // Vite
    if (cmd.includes('vite')) {
        if (cmd.includes('preview'))
            return { name: 'Vite', type: 'Preview Server', category: 'frontend' };
        return { name: 'Vite', type: 'Dev Server', category: 'frontend' };
    }
    // React (Create React App)
    if (cmd.includes('react-scripts')) {
        return { name: 'Create React App', type: 'Dev Server', category: 'frontend' };
    }
    // Vue
    if (cmd.includes('vue-cli') || cmd.includes('@vue/cli')) {
        return { name: 'Vue CLI', type: 'Dev Server', category: 'frontend' };
    }
    // Nuxt (fullstack but primarily frontend)
    if (cmd.includes('nuxt')) {
        if (cmd.includes('dev'))
            return { name: 'Nuxt', type: 'Development Server', category: 'frontend' };
        return { name: 'Nuxt', type: 'Server', category: 'frontend' };
    }
    // Remix (fullstack but primarily frontend)
    if (cmd.includes('remix')) {
        return { name: 'Remix', type: 'Dev Server', category: 'frontend' };
    }
    // Astro
    if (cmd.includes('astro')) {
        if (cmd.includes('dev'))
            return { name: 'Astro', type: 'Dev Server', category: 'frontend' };
        if (cmd.includes('preview'))
            return { name: 'Astro', type: 'Preview Server', category: 'frontend' };
        return { name: 'Astro', type: 'Server', category: 'frontend' };
    }
    // SvelteKit
    if (cmd.includes('svelte-kit') || cmd.includes('sveltekit')) {
        return { name: 'SvelteKit', type: 'Dev Server', category: 'frontend' };
    }
    // Gatsby
    if (cmd.includes('gatsby')) {
        return { name: 'Gatsby', type: 'Dev Server', category: 'frontend' };
    }
    // Webpack Dev Server
    if (cmd.includes('webpack') && cmd.includes('serve')) {
        return { name: 'Webpack', type: 'Dev Server', category: 'frontend' };
    }
    // Parcel
    if (cmd.includes('parcel')) {
        return { name: 'Parcel', type: 'Dev Server', category: 'frontend' };
    }
    // esbuild (can be both, but typically frontend bundling)
    if (cmd.includes('esbuild')) {
        return { name: 'esbuild', type: 'Dev Server', category: 'frontend' };
    }
    // Turbopack
    if (cmd.includes('turbopack')) {
        return { name: 'Turbopack', type: 'Dev Server', category: 'frontend' };
    }
    // === BACKEND FRAMEWORKS ===
    // Express
    if (cmd.includes('express') || (cmd.includes('node') && cmd.includes('server'))) {
        return { name: 'Express', type: 'API Server', category: 'backend' };
    }
    // NestJS
    if (cmd.includes('nest')) {
        return { name: 'NestJS', type: 'API Server', category: 'backend' };
    }
    // Fastify
    if (cmd.includes('fastify')) {
        return { name: 'Fastify', type: 'API Server', category: 'backend' };
    }
    // Hono
    if (cmd.includes('hono')) {
        return { name: 'Hono', type: 'API Server', category: 'backend' };
    }
    // Python / Django / Flask / FastAPI
    if (cmd.includes('python') || cmd.includes('python3')) {
        if (cmd.includes('django') || cmd.includes('manage.py')) {
            return { name: 'Django', type: 'Web Framework', category: 'backend' };
        }
        if (cmd.includes('flask')) {
            return { name: 'Flask', type: 'API Server', category: 'backend' };
        }
        if (cmd.includes('fastapi')) {
            return { name: 'FastAPI', type: 'API Server', category: 'backend' };
        }
        if (cmd.includes('uvicorn')) {
            return { name: 'Uvicorn', type: 'ASGI Server', category: 'backend' };
        }
        if (cmd.includes('gunicorn')) {
            return { name: 'Gunicorn', type: 'WSGI Server', category: 'backend' };
        }
        return { name: 'Python', type: 'Server', category: 'backend' };
    }
    // Ruby / Rails
    if (cmd.includes('ruby') || cmd.includes('rails')) {
        if (cmd.includes('rails')) {
            return { name: 'Ruby on Rails', type: 'Web Framework', category: 'backend' };
        }
        return { name: 'Ruby', type: 'Server', category: 'backend' };
    }
    // PHP / Laravel
    if (cmd.includes('php')) {
        if (cmd.includes('artisan')) {
            return { name: 'Laravel', type: 'Web Framework', category: 'backend' };
        }
        return { name: 'PHP', type: 'Built-in Server', category: 'backend' };
    }
    // Go
    if (cmd.includes('go run') || cmd.includes('go build')) {
        return { name: 'Go', type: 'Server', category: 'backend' };
    }
    // Rust / Axum / Actix
    if (cmd.includes('cargo')) {
        return { name: 'Rust', type: 'Server', category: 'backend' };
    }
    // Supabase
    if (cmd.includes('supabase')) {
        return { name: 'Supabase', type: 'Local Dev', category: 'backend' };
    }
    // === DATABASE SERVICES ===
    // PostgreSQL
    if (cmd.includes('postgres') || cmd.includes('psql') || cmd.includes('pg_')) {
        return { name: 'PostgreSQL', type: 'Database', category: 'database' };
    }
    // MySQL
    if (cmd.includes('mysql') || cmd.includes('mariadb')) {
        return { name: 'MySQL', type: 'Database', category: 'database' };
    }
    // MongoDB
    if (cmd.includes('mongo') || cmd.includes('mongod')) {
        return { name: 'MongoDB', type: 'Database', category: 'database' };
    }
    // Redis
    if (cmd.includes('redis')) {
        return { name: 'Redis', type: 'Cache/DB', category: 'database' };
    }
    // SQLite (usually embedded, but sometimes served)
    if (cmd.includes('sqlite')) {
        return { name: 'SQLite', type: 'Database', category: 'database' };
    }
    // === TOOL SERVICES ===
    // Storybook
    if (cmd.includes('storybook')) {
        return { name: 'Storybook', type: 'Component Explorer', category: 'tool' };
    }
    // Docusaurus
    if (cmd.includes('docusaurus')) {
        return { name: 'Docusaurus', type: 'Documentation', category: 'tool' };
    }
    // Eleventy
    if (cmd.includes('eleventy') || cmd.includes('11ty')) {
        return { name: 'Eleventy', type: 'Static Site', category: 'frontend' };
    }
    // Hugo
    if (cmd.includes('hugo')) {
        return { name: 'Hugo', type: 'Static Site', category: 'frontend' };
    }
    // Jekyll
    if (cmd.includes('jekyll')) {
        return { name: 'Jekyll', type: 'Static Site', category: 'frontend' };
    }
    // Prisma Studio
    if (cmd.includes('prisma') && cmd.includes('studio')) {
        return { name: 'Prisma Studio', type: 'Database UI', category: 'tool' };
    }
    // Drizzle Studio
    if (cmd.includes('drizzle') && cmd.includes('studio')) {
        return { name: 'Drizzle Studio', type: 'Database UI', category: 'tool' };
    }
    // GraphQL Playground / Apollo Studio
    if (cmd.includes('graphql') || cmd.includes('apollo')) {
        return { name: 'GraphQL', type: 'API Explorer', category: 'tool' };
    }
    // === WEB SERVERS / PROXIES ===
    // Nginx
    if (cmd.includes('nginx')) {
        return { name: 'Nginx', type: 'Web Server', category: 'backend' };
    }
    // Apache
    if (cmd.includes('apache') || cmd.includes('httpd')) {
        return { name: 'Apache', type: 'Web Server', category: 'backend' };
    }
    // Caddy
    if (cmd.includes('caddy')) {
        return { name: 'Caddy', type: 'Web Server', category: 'backend' };
    }
    // === RUNTIMES ===
    // Generic Node
    if (cmd.includes('node') || cmd.includes('nodejs')) {
        if (cmd.includes('ts-node')) {
            return { name: 'ts-node', type: 'TypeScript Runner', category: 'backend' };
        }
        if (cmd.includes('nodemon')) {
            return { name: 'Nodemon', type: 'Node Dev Server', category: 'backend' };
        }
        // Check for common API patterns
        if (cmd.includes('api') || cmd.includes('server') || cmd.includes('backend')) {
            return { name: 'Node.js', type: 'API Server', category: 'backend' };
        }
        return { name: 'Node.js', type: 'Process', category: 'other' };
    }
    // Bun
    if (cmd.includes('bun')) {
        return { name: 'Bun', type: 'Runtime', category: 'backend' };
    }
    // Deno
    if (cmd.includes('deno')) {
        return { name: 'Deno', type: 'Runtime', category: 'backend' };
    }
    // Docker
    if (cmd.includes('docker')) {
        return { name: 'Docker', type: 'Container', category: 'other' };
    }
    // Default
    return { name: command || 'Unknown', type: 'Process', category: 'other' };
}
// Extract project name from working directory
function extractProjectName(workingDirectory) {
    if (!workingDirectory)
        return undefined;
    // Get the last directory name
    const parts = workingDirectory.split('/');
    const projectDir = parts[parts.length - 1];
    // Skip common non-project directories
    const skipDirs = ['src', 'app', 'apps', 'packages', 'dist', 'build', 'node_modules'];
    if (skipDirs.includes(projectDir.toLowerCase())) {
        // Go up one level
        return parts[parts.length - 2] || projectDir;
    }
    return projectDir;
}
function parseLsofOutput(output) {
    const entries = [];
    const lines = output.trim().split('\n');
    for (const line of lines) {
        // lsof output format: COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME
        const parts = line.trim().split(/\s+/);
        if (parts.length < 9)
            continue;
        const [command, pidStr, user, , , , , , name] = parts;
        // Extract port from NAME field
        const portMatch = name.match(/:(\d+)$/);
        if (!portMatch)
            continue;
        const port = parseInt(portMatch[1], 10);
        const pid = parseInt(pidStr, 10);
        if (isNaN(port) || isNaN(pid))
            continue;
        if (!TARGET_PORTS.includes(port))
            continue;
        // Avoid duplicates
        if (!entries.some((e) => e.port === port)) {
            entries.push({
                port,
                pid,
                process: command,
                user,
            });
        }
    }
    return entries;
}
// Get full command for a specific PID
async function getProcessCommand(pid) {
    try {
        const { stdout } = await execAsync(`ps -p ${pid} -o command=`, {
            timeout: 5000,
        });
        return stdout.trim() || undefined;
    }
    catch {
        return undefined;
    }
}
// Get working directory for a specific PID
async function getWorkingDirectory(pid) {
    try {
        const { stdout } = await execAsync(`lsof -p ${pid} | grep cwd | awk '{print $NF}'`, {
            timeout: 5000,
        });
        return stdout.trim() || undefined;
    }
    catch {
        return undefined;
    }
}
// Get process stats (memory, CPU, start time)
async function getProcessStats(pid) {
    try {
        const { stdout } = await execAsync(`ps -p ${pid} -o %mem=,%cpu=,lstart=`, {
            timeout: 5000,
        });
        const parts = stdout.trim().split(/\s+/);
        if (parts.length >= 7) {
            const memory = parseFloat(parts[0]).toFixed(1) + '%';
            const cpu = parseFloat(parts[1]).toFixed(1) + '%';
            // lstart format: "Day Mon DD HH:MM:SS YYYY"
            const startTime = parts.slice(2).join(' ');
            return { memory, cpu, startTime };
        }
        return undefined;
    }
    catch {
        return undefined;
    }
}
// System processes and macOS services to exclude
const SYSTEM_PROCESSES = new Set([
    // macOS system daemons
    'launchd',
    'kernel_task',
    'mds',
    'mds_stores',
    'mdworker',
    'mdworker_shared',
    'loginwindow',
    'WindowServer',
    'SystemUIServer',
    'Dock',
    'Finder',
    'UserEventAgent',
    'coreduetd',
    'cfprefsd',
    'distnoted',
    'trustd',
    'secinitd',
    'securityd',
    'tccd',
    'coreauthd',
    'corespeechd',
    'identityservicesd',
    'cloudd',
    'bird',
    'nsurlsessiond',
    'sharingd',
    'rapportd',
    'CommCenter',
    'bluetoothd',
    'airportd',
    'apsd',
    'containermanagerd',
    'ControlCenter',
    'controlcent',
    'configd',
    'notifyd',
    'usermanagerd',
    'powerd',
    'diagnosticd',
    'logd',
    'syslogd',
    'cron',
    'cupsd',
    'fseventsd',
    'lsd',
    'pbs',
    'dprivacy',
    'revisiond',
    'smd',
    'ReportCrash',
    'opendirectoryd',
    'netbiosd',
    'locationd',
    'geod',
    'mediaremoted',
    'medialibraryse',
    'coremediaiod',
    'routined',
    'duetexpertd',
    'biomed',
    'thermalmonitord',
    'audiomxd',
    'coreaudiod',
    'corebrightnessd',
    'askpermissiond',
    'MTLCompilerServ',
    'displaypolicyd',
    'remoted',
    'symptomsd',
    'analyticsd',
    'secd',
    'keybagd',
    'sandboxd',
    'contextstored',
    'UserNotificationCen',
    'NotificationCen',
    'storeaccountd',
    'StorageManageme',
    'mDNSResponder',
    'networkservicep',
    'fileproviderd',
    'diskarbitrationd',
    'sysmond',
    'syspolicyd',
    'spindump',
    'watchdogd',
    // Apple apps/services
    'Safari',
    'Mail',
    'Music',
    'Photos',
    'Preview',
    'TextEdit',
    'Calendar',
    'Contacts',
    'Notes',
    'Reminders',
    'FaceTime',
    'Messages',
    'Maps',
    'AppStore',
    'Spotlight',
    'AMPDeviceDiscov',
    'AMPLibraryAgent',
    'com.apple.',
    // Common system users to exclude
    '_spotlight',
    '_locationd',
    '_mdnsresponder',
    'root',
    // Other system-like processes
    'fontd',
    'fontworker',
    'iconservicesage',
    'AppSSOAgent',
    'LocalAuthentica',
    'BiomeAgent',
    'ctkd',
    'familycircled',
    'passd',
    'homed',
    'suggestd',
    'photoanalysisd',
    'mediaanalysisd',
    'intelligenceflo',
    'triald',
    'translationd',
    'WordOfTheDay',
    'ScreenTimeAgent',
    'GameController',
]);
// Check if a process looks like a macOS system process
function isSystemProcess(process, user, fullCommand) {
    // Check against known system processes
    if (SYSTEM_PROCESSES.has(process))
        return true;
    // Check if process name starts with any system process prefix
    for (const sysProc of SYSTEM_PROCESSES) {
        if (process.toLowerCase().startsWith(sysProc.toLowerCase()))
            return true;
    }
    // System users
    if (user.startsWith('_') || user === 'root')
        return true;
    // Check command for Apple/system paths
    const cmd = (fullCommand || '').toLowerCase();
    if (cmd.includes('/system/library/'))
        return true;
    if (cmd.includes('/usr/libexec/'))
        return true;
    if (cmd.includes('com.apple.'))
        return true;
    if (cmd.includes('/applications/utilities/'))
        return true;
    // If the process doesn't look like a development tool/framework
    // and has a very short/generic name, it might be a system process
    const shortSystemNames = ['mdns', 'dns', 'sync', 'cloud', 'push', 'auth'];
    if (shortSystemNames.some(n => process.toLowerCase().includes(n)))
        return true;
    return false;
}
export async function scanPorts() {
    try {
        const { stdout } = await execAsync('lsof -i -P -n | grep LISTEN', {
            timeout: 10000,
        });
        const entries = parseLsofOutput(stdout);
        // Enrich each entry with additional data
        const enrichedEntries = await Promise.all(entries.map(async (entry) => {
            const [fullCommand, workingDirectory, stats] = await Promise.all([
                getProcessCommand(entry.pid),
                getWorkingDirectory(entry.pid),
                getProcessStats(entry.pid),
            ]);
            const detected = detectFramework(entry.process, fullCommand || '');
            return {
                port: entry.port,
                pid: entry.pid,
                process: entry.process,
                command: entry.process,
                fullCommand,
                detectedName: detected.name,
                detectedType: detected.type,
                serviceCategory: detected.category,
                workingDirectory,
                projectName: extractProjectName(workingDirectory),
                memoryUsage: stats?.memory,
                cpuUsage: stats?.cpu,
                startTime: stats?.startTime,
                user: entry.user,
            };
        }));
        // Filter out system/macOS processes
        const filteredEntries = enrichedEntries.filter(entry => {
            // Skip system processes
            if (isSystemProcess(entry.process, entry.user || '', entry.fullCommand)) {
                return false;
            }
            return true;
        });
        const result = z.array(PortInfoSchema).safeParse(filteredEntries);
        if (!result.success) {
            console.error('Port data validation failed:', result.error);
            return [];
        }
        return result.data;
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message.includes('Command failed') && error.message.includes('grep')) {
                return [];
            }
            console.error('Port scanning error:', error.message);
        }
        return [];
    }
}
// Kill a process by PID
export async function killProcess(pid, activePids) {
    // Validate that the PID is in our active list (security measure)
    if (!activePids.has(pid)) {
        return { success: false, message: 'Process not found in active port list' };
    }
    try {
        await execAsync(`kill ${pid}`, { timeout: 5000 });
        return { success: true, message: `Process ${pid} terminated` };
    }
    catch (error) {
        // Try SIGKILL if regular kill fails
        try {
            await execAsync(`kill -9 ${pid}`, { timeout: 5000 });
            return { success: true, message: `Process ${pid} force terminated` };
        }
        catch {
            return {
                success: false,
                message: error instanceof Error ? error.message : 'Failed to kill process'
            };
        }
    }
}
// === SSH CONNECTION SCANNING ===
// Processes to exclude from SSH detection
const SSH_EXCLUDE_PROCESSES = new Set([
    'ssh-agent',
    'ssh-add',
    'sshd',
    'ssh-keygen',
    'ssh-keyscan',
    'ssh-copy-id',
]);
// Parse SSH command to extract tunnels
function parseSSHTunnels(command) {
    const tunnels = [];
    // Match -L localport:remotehost:remoteport (local forward)
    const localForwardRegex = /-L\s*(\d+):([^:\s]+):(\d+)/g;
    let match;
    while ((match = localForwardRegex.exec(command)) !== null) {
        tunnels.push({
            localPort: parseInt(match[1], 10),
            remoteHost: match[2],
            remotePort: parseInt(match[3], 10),
            direction: 'local',
        });
    }
    // Match -R remoteport:localhost:localport (remote forward)
    const remoteForwardRegex = /-R\s*(\d+):([^:\s]+):(\d+)/g;
    while ((match = remoteForwardRegex.exec(command)) !== null) {
        tunnels.push({
            localPort: parseInt(match[3], 10),
            remoteHost: match[2],
            remotePort: parseInt(match[1], 10),
            direction: 'remote',
        });
    }
    return tunnels;
}
// Parse user@host from SSH command
function parseSSHUserHost(command) {
    // Remove flags and their arguments first
    const cleanCmd = command
        .replace(/-[LRDNfnqTtVvXxYy]\s*\S*/g, '') // Remove flag with argument
        .replace(/-[LRDNfnqTtVvXxYy]/g, '') // Remove standalone flags
        .replace(/-p\s*\d+/g, '') // Remove -p port
        .replace(/-i\s*\S+/g, '') // Remove -i identity file
        .replace(/-o\s*\S+/g, '') // Remove -o options
        .trim();
    // Find user@host or just host pattern
    const parts = cleanCmd.split(/\s+/);
    for (const part of parts) {
        // Skip if it looks like a command or path
        if (part.startsWith('-') || part.startsWith('/') || part === 'ssh')
            continue;
        // Check for user@host pattern
        const userHostMatch = part.match(/^([^@]+)@(.+)$/);
        if (userHostMatch) {
            return { user: userHostMatch[1], host: userHostMatch[2] };
        }
        // If it looks like a hostname (contains . or is simple alphanumeric)
        if (part.includes('.') || /^[a-zA-Z0-9-]+$/.test(part)) {
            return { host: part };
        }
    }
    return null;
}
// Calculate human-readable uptime from start time
function calculateSSHUptime(startTime) {
    try {
        const start = new Date(startTime);
        const now = new Date();
        const diffMs = now.getTime() - start.getTime();
        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        if (days > 0) {
            return `${days}d ${hours % 24}h`;
        }
        else if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        }
        else if (minutes > 0) {
            return `${minutes}m`;
        }
        else {
            return `${seconds}s`;
        }
    }
    catch {
        return 'unknown';
    }
}
// Get process start time for SSH
async function getSSHProcessStartTime(pid) {
    try {
        const { stdout } = await execAsync(`ps -p ${pid} -o lstart=`, {
            timeout: 5000,
        });
        return stdout.trim() || undefined;
    }
    catch {
        return undefined;
    }
}
// Get remote IP from lsof for a PID
async function getSSHRemoteIp(pid) {
    try {
        const { stdout } = await execAsync(`lsof -p ${pid} -i | grep -E 'IPv[46]' | grep ESTABLISHED`, {
            timeout: 5000,
        });
        // Format: ssh PID user 3u IPv4 ... TCP host:port->remote:port (ESTABLISHED)
        const match = stdout.match(/->([^:]+):/);
        return match ? match[1] : undefined;
    }
    catch {
        return undefined;
    }
}
// Scan for active SSH connections
export async function scanSSHConnections() {
    try {
        // Find SSH client processes (not daemons, agents, etc.)
        const { stdout } = await execAsync(`ps aux | grep -E '[s]sh\\s+-|[s]sh\\s+[^-]' | grep -v grep`, { timeout: 10000 });
        const lines = stdout.trim().split('\n').filter(Boolean);
        const connections = [];
        for (const line of lines) {
            const parts = line.trim().split(/\s+/);
            if (parts.length < 11)
                continue;
            const pid = parseInt(parts[1], 10);
            if (isNaN(pid))
                continue;
            // Get the full command (everything from column 11 onwards)
            const command = parts.slice(10).join(' ');
            // Skip excluded processes
            const processName = parts[10].split('/').pop() || '';
            if (SSH_EXCLUDE_PROCESSES.has(processName))
                continue;
            // Must be an actual ssh command
            if (!command.includes('ssh'))
                continue;
            // Parse user@host
            const userHost = parseSSHUserHost(command);
            if (!userHost)
                continue;
            // Parse tunnels from command
            const tunnels = parseSSHTunnels(command);
            // Get additional info
            const [startTime, remoteIp] = await Promise.all([
                getSSHProcessStartTime(pid),
                getSSHRemoteIp(pid),
            ]);
            const uptime = startTime ? calculateSSHUptime(startTime) : undefined;
            connections.push({
                pid,
                remoteHost: userHost.host,
                remoteUser: userHost.user,
                tunnels,
                startTime,
                uptime,
                command,
                remoteIp,
            });
        }
        // Validate with Zod
        const result = SSHConnectionArraySchema.safeParse(connections);
        if (!result.success) {
            console.error('SSH connection validation failed:', result.error);
            return [];
        }
        return result.data;
    }
    catch (error) {
        // grep returns exit code 1 when no matches
        if (error instanceof Error && error.message.includes('Command failed')) {
            return [];
        }
        console.error('SSH scanning error:', error);
        return [];
    }
}
//# sourceMappingURL=scanner.js.map