// Server-side port scanning utilities
// NOTE: This file uses Node.js APIs and can only be imported in server components/API routes

import { exec } from 'child_process'
import { promisify } from 'util'

// Re-export client-safe types and utilities
export {
  type ServiceCategory,
  type PortInfo,
  type ProjectGroup,
  PortInfoSchema,
  PortInfoArraySchema,
  groupPortsByProject,
  CATEGORY_INFO,
} from './ports-client'

import { PortInfoArraySchema, type ServiceCategory, type PortInfo } from './ports-client'

const execAsync = promisify(exec)

// Port range to scan (3000-9000 for dev services)
const PORT_RANGE = { min: 3000, max: 9000 }

// Check if a port is within our scan range
function isPortInRange(port: number): boolean {
  return port >= PORT_RANGE.min && port <= PORT_RANGE.max
}

// Detect what's running based on command - returns name, type, and category
function detectFramework(command: string, fullCommand: string): { name: string; type: string; category: ServiceCategory } {
  const cmd = (fullCommand || command).toLowerCase()

  // === FRONTEND FRAMEWORKS ===
  
  // Next.js (fullstack but primarily frontend)
  if (cmd.includes('next') || cmd.includes('.next')) {
    if (cmd.includes('dev')) return { name: 'Next.js', type: 'Development Server', category: 'frontend' }
    if (cmd.includes('start')) return { name: 'Next.js', type: 'Production Server', category: 'frontend' }
    return { name: 'Next.js', type: 'Server', category: 'frontend' }
  }

  // Vite
  if (cmd.includes('vite')) {
    if (cmd.includes('preview')) return { name: 'Vite', type: 'Preview Server', category: 'frontend' }
    return { name: 'Vite', type: 'Dev Server', category: 'frontend' }
  }

  // React (Create React App)
  if (cmd.includes('react-scripts')) {
    return { name: 'Create React App', type: 'Dev Server', category: 'frontend' }
  }

  // Vue
  if (cmd.includes('vue-cli') || cmd.includes('@vue/cli')) {
    return { name: 'Vue CLI', type: 'Dev Server', category: 'frontend' }
  }

  // Nuxt (fullstack but primarily frontend)
  if (cmd.includes('nuxt')) {
    if (cmd.includes('dev')) return { name: 'Nuxt', type: 'Development Server', category: 'frontend' }
    return { name: 'Nuxt', type: 'Server', category: 'frontend' }
  }

  // Remix (fullstack but primarily frontend)
  if (cmd.includes('remix')) {
    return { name: 'Remix', type: 'Dev Server', category: 'frontend' }
  }

  // Astro
  if (cmd.includes('astro')) {
    if (cmd.includes('dev')) return { name: 'Astro', type: 'Dev Server', category: 'frontend' }
    if (cmd.includes('preview')) return { name: 'Astro', type: 'Preview Server', category: 'frontend' }
    return { name: 'Astro', type: 'Server', category: 'frontend' }
  }

  // SvelteKit
  if (cmd.includes('svelte-kit') || cmd.includes('sveltekit')) {
    return { name: 'SvelteKit', type: 'Dev Server', category: 'frontend' }
  }

  // Gatsby
  if (cmd.includes('gatsby')) {
    return { name: 'Gatsby', type: 'Dev Server', category: 'frontend' }
  }

  // Webpack Dev Server
  if (cmd.includes('webpack') && cmd.includes('serve')) {
    return { name: 'Webpack', type: 'Dev Server', category: 'frontend' }
  }

  // Parcel
  if (cmd.includes('parcel')) {
    return { name: 'Parcel', type: 'Dev Server', category: 'frontend' }
  }

  // esbuild (can be both, but typically frontend bundling)
  if (cmd.includes('esbuild')) {
    return { name: 'esbuild', type: 'Dev Server', category: 'frontend' }
  }

  // Turbopack
  if (cmd.includes('turbopack')) {
    return { name: 'Turbopack', type: 'Dev Server', category: 'frontend' }
  }

  // === BACKEND FRAMEWORKS ===

  // Express
  if (cmd.includes('express') || (cmd.includes('node') && cmd.includes('server'))) {
    return { name: 'Express', type: 'API Server', category: 'backend' }
  }

  // NestJS
  if (cmd.includes('nest')) {
    return { name: 'NestJS', type: 'API Server', category: 'backend' }
  }

  // Fastify
  if (cmd.includes('fastify')) {
    return { name: 'Fastify', type: 'API Server', category: 'backend' }
  }

  // Hono
  if (cmd.includes('hono')) {
    return { name: 'Hono', type: 'API Server', category: 'backend' }
  }

  // Python / Django / Flask / FastAPI
  if (cmd.includes('python') || cmd.includes('python3')) {
    if (cmd.includes('django') || cmd.includes('manage.py')) {
      return { name: 'Django', type: 'Web Framework', category: 'backend' }
    }
    if (cmd.includes('flask')) {
      return { name: 'Flask', type: 'API Server', category: 'backend' }
    }
    if (cmd.includes('fastapi')) {
      return { name: 'FastAPI', type: 'API Server', category: 'backend' }
    }
    if (cmd.includes('uvicorn')) {
      return { name: 'Uvicorn', type: 'ASGI Server', category: 'backend' }
    }
    if (cmd.includes('gunicorn')) {
      return { name: 'Gunicorn', type: 'WSGI Server', category: 'backend' }
    }
    return { name: 'Python', type: 'Server', category: 'backend' }
  }

  // Ruby / Rails
  if (cmd.includes('ruby') || cmd.includes('rails')) {
    if (cmd.includes('rails')) {
      return { name: 'Ruby on Rails', type: 'Web Framework', category: 'backend' }
    }
    return { name: 'Ruby', type: 'Server', category: 'backend' }
  }

  // PHP / Laravel
  if (cmd.includes('php')) {
    if (cmd.includes('artisan')) {
      return { name: 'Laravel', type: 'Web Framework', category: 'backend' }
    }
    return { name: 'PHP', type: 'Built-in Server', category: 'backend' }
  }

  // Go
  if (cmd.includes('go run') || cmd.includes('go build')) {
    return { name: 'Go', type: 'Server', category: 'backend' }
  }

  // Rust / Axum / Actix
  if (cmd.includes('cargo')) {
    return { name: 'Rust', type: 'Server', category: 'backend' }
  }

  // Supabase
  if (cmd.includes('supabase')) {
    return { name: 'Supabase', type: 'Local Dev', category: 'backend' }
  }

  // === DATABASE SERVICES ===

  // PostgreSQL
  if (cmd.includes('postgres') || cmd.includes('psql') || cmd.includes('pg_')) {
    return { name: 'PostgreSQL', type: 'Database', category: 'database' }
  }

  // MySQL
  if (cmd.includes('mysql') || cmd.includes('mariadb')) {
    return { name: 'MySQL', type: 'Database', category: 'database' }
  }

  // MongoDB
  if (cmd.includes('mongo') || cmd.includes('mongod')) {
    return { name: 'MongoDB', type: 'Database', category: 'database' }
  }

  // Redis
  if (cmd.includes('redis')) {
    return { name: 'Redis', type: 'Cache/DB', category: 'database' }
  }

  // SQLite (usually embedded, but sometimes served)
  if (cmd.includes('sqlite')) {
    return { name: 'SQLite', type: 'Database', category: 'database' }
  }

  // === TOOL SERVICES ===

  // Storybook
  if (cmd.includes('storybook')) {
    return { name: 'Storybook', type: 'Component Explorer', category: 'tool' }
  }

  // Docusaurus
  if (cmd.includes('docusaurus')) {
    return { name: 'Docusaurus', type: 'Documentation', category: 'tool' }
  }

  // Eleventy
  if (cmd.includes('eleventy') || cmd.includes('11ty')) {
    return { name: 'Eleventy', type: 'Static Site', category: 'frontend' }
  }

  // Hugo
  if (cmd.includes('hugo')) {
    return { name: 'Hugo', type: 'Static Site', category: 'frontend' }
  }

  // Jekyll
  if (cmd.includes('jekyll')) {
    return { name: 'Jekyll', type: 'Static Site', category: 'frontend' }
  }

  // Prisma Studio
  if (cmd.includes('prisma') && cmd.includes('studio')) {
    return { name: 'Prisma Studio', type: 'Database UI', category: 'tool' }
  }

  // Drizzle Studio
  if (cmd.includes('drizzle') && cmd.includes('studio')) {
    return { name: 'Drizzle Studio', type: 'Database UI', category: 'tool' }
  }

  // GraphQL Playground / Apollo Studio
  if (cmd.includes('graphql') || cmd.includes('apollo')) {
    return { name: 'GraphQL', type: 'API Explorer', category: 'tool' }
  }

  // === WEB SERVERS / PROXIES ===

  // Nginx
  if (cmd.includes('nginx')) {
    return { name: 'Nginx', type: 'Web Server', category: 'backend' }
  }

  // Apache
  if (cmd.includes('apache') || cmd.includes('httpd')) {
    return { name: 'Apache', type: 'Web Server', category: 'backend' }
  }

  // Caddy
  if (cmd.includes('caddy')) {
    return { name: 'Caddy', type: 'Web Server', category: 'backend' }
  }

  // === RUNTIMES ===

  // Generic Node
  if (cmd.includes('node') || cmd.includes('nodejs')) {
    if (cmd.includes('ts-node')) {
      return { name: 'ts-node', type: 'TypeScript Runner', category: 'backend' }
    }
    if (cmd.includes('nodemon')) {
      return { name: 'Nodemon', type: 'Node Dev Server', category: 'backend' }
    }
    // Check for common API patterns
    if (cmd.includes('api') || cmd.includes('server') || cmd.includes('backend')) {
      return { name: 'Node.js', type: 'API Server', category: 'backend' }
    }
    return { name: 'Node.js', type: 'Process', category: 'other' }
  }

  // Bun
  if (cmd.includes('bun')) {
    return { name: 'Bun', type: 'Runtime', category: 'backend' }
  }

  // Deno
  if (cmd.includes('deno')) {
    return { name: 'Deno', type: 'Runtime', category: 'backend' }
  }

  // Docker
  if (cmd.includes('docker')) {
    return { name: 'Docker', type: 'Container', category: 'other' }
  }

  // Default
  return { name: command || 'Unknown', type: 'Process', category: 'other' }
}

// Extract project name from working directory
function extractProjectName(workingDirectory: string | undefined): string | undefined {
  if (!workingDirectory) return undefined
  
  // Get the last directory name
  const parts = workingDirectory.split('/')
  const projectDir = parts[parts.length - 1]
  
  // Skip common non-project directories
  const skipDirs = ['src', 'app', 'apps', 'packages', 'dist', 'build', 'node_modules']
  if (skipDirs.includes(projectDir.toLowerCase())) {
    // Go up one level
    return parts[parts.length - 2] || projectDir
  }
  
  return projectDir
}

interface LsofEntry {
  port: number
  pid: number
  process: string
  user: string
}

function parseLsofOutput(output: string): LsofEntry[] {
  const entries: LsofEntry[] = []
  const lines = output.trim().split('\n')

  for (const line of lines) {
    // lsof output format: COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME
    const parts = line.trim().split(/\s+/)
    if (parts.length < 9) continue

    const [command, pidStr, user, , , , , , name] = parts

    // Extract port from NAME field
    const portMatch = name.match(/:(\d+)$/)
    if (!portMatch) continue

    const port = parseInt(portMatch[1], 10)
    const pid = parseInt(pidStr, 10)

    if (isNaN(port) || isNaN(pid)) continue
    if (!isPortInRange(port)) continue

    // Avoid duplicates
    if (!entries.some((e) => e.port === port)) {
      entries.push({
        port,
        pid,
        process: command,
        user,
      })
    }
  }

  return entries
}

// Get full command for a specific PID
async function getProcessCommand(pid: number): Promise<string | undefined> {
  try {
    const { stdout } = await execAsync(`ps -p ${pid} -o command=`, {
      timeout: 5000,
    })
    return stdout.trim() || undefined
  } catch {
    return undefined
  }
}

// Get working directory for a specific PID
async function getWorkingDirectory(pid: number): Promise<string | undefined> {
  try {
    const { stdout } = await execAsync(`lsof -p ${pid} | grep cwd | awk '{print $NF}'`, {
      timeout: 5000,
    })
    return stdout.trim() || undefined
  } catch {
    return undefined
  }
}

// Get process stats (memory, CPU, start time)
async function getProcessStats(pid: number): Promise<{ memory: string; cpu: string; startTime: string } | undefined> {
  try {
    const { stdout } = await execAsync(`ps -p ${pid} -o %mem=,%cpu=,lstart=`, {
      timeout: 5000,
    })
    const parts = stdout.trim().split(/\s+/)
    if (parts.length >= 7) {
      const memory = parseFloat(parts[0]).toFixed(1) + '%'
      const cpu = parseFloat(parts[1]).toFixed(1) + '%'
      // lstart format: "Day Mon DD HH:MM:SS YYYY"
      const startTime = parts.slice(2).join(' ')
      return { memory, cpu, startTime }
    }
    return undefined
  } catch {
    return undefined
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
  // Desktop applications (not dev servers)
  'Figma',
  'figma_agent',
  'Slack',
  'Slack Helper',
  'Discord',
  'Spotify',
  'Zoom',
  'zoom.us',
  'Microsoft Teams',
  'Teams',
  'Notion',
  'Notion Helper',
  'Dropbox',
  'Google Chrome',
  'Google Chrome Helper',
  'Firefox',
  'Arc',
  'Brave Browser',
  'Opera',
  'Vivaldi',
  '1Password',
  'Bitwarden',
  'Alfred',
  'Raycast',
  'CleanMyMac',
  'Bartender',
  'iStat Menus',
  'Little Snitch',
  'Lulu',
  'Amphetamine',
  'Magnet',
  'Rectangle',
  'BetterTouchTool',
  'Karabiner',
  'Hammerspoon',
  'Linear',
  'Linear Helper',
  'Obsidian',
  'Obsidian Helper',
  'Bear',
  'Craft',
  'Things',
  'Todoist',
  'TickTick',
  'Fantastical',
  'Cron',
  'Calendars',
  'Spark',
  'Airmail',
  'Superhuman',
  'Postman',
  'Insomnia',
  'TablePlus',
  'Sequel Pro',
  'DBeaver',
  'MongoDB Compass',
  'Transmit',
  'Cyberduck',
  'FileZilla',
  'Tower',
  'Fork',
  'GitKraken',
  'Sourcetree',
  'Simulator',
  'iPhone Simulator',
  'iOS Simulator',
  'Android Studio',
  'Xcode',
  'IntelliJ IDEA',
  'WebStorm',
  'PyCharm',
  'PhpStorm',
  'GoLand',
  'RubyMine',
  'CLion',
  'DataGrip',
  'Rider',
  'AppCode',
  'Sketch',
  'Adobe',
  'Photoshop',
  'Illustrator',
  'After Effects',
  'Premiere',
  'Creative Cloud',
  'Lightroom',
  'VLC',
  'IINA',
  'QuickTime',
  'HandBrake',
  'OBS',
  'Streamlabs',
  'Skype',
  'WhatsApp',
  'Telegram',
  'Signal',
  'WeChat',
  'LINE',
  'Messenger',
  'FaceTime',
  'Steam',
  'Epic Games',
  'Battle.net',
  'GOG Galaxy',
  'Origin',
  'Ubisoft Connect',
])

// Check if a process looks like a macOS system process or desktop app (not a dev server)
function isSystemProcess(process: string, user: string, fullCommand: string | undefined): boolean {
  // Check against known system processes and desktop apps
  if (SYSTEM_PROCESSES.has(process)) return true

  // Check if process name starts with any blocklisted process prefix
  const processLower = process.toLowerCase()
  for (const sysProc of SYSTEM_PROCESSES) {
    if (processLower.startsWith(sysProc.toLowerCase())) return true
  }

  // System users
  if (user.startsWith('_') || user === 'root') return true

  // Check command for Apple/system paths
  const cmd = (fullCommand || '').toLowerCase()
  if (cmd.includes('/system/library/')) return true
  if (cmd.includes('/usr/libexec/')) return true
  if (cmd.includes('com.apple.')) return true
  if (cmd.includes('/applications/utilities/')) return true

  // Desktop apps from /Applications (but allow specific dev tools)
  if (cmd.includes('/applications/') && !isDevTool(cmd)) return true

  // Electron helper processes (common pattern for desktop apps)
  if (processLower.includes(' helper') || processLower.endsWith('helper')) return true

  // If the process doesn't look like a development tool/framework
  // and has a very short/generic name, it might be a system process
  const shortSystemNames = ['mdns', 'dns', 'sync', 'cloud', 'push', 'auth']
  if (shortSystemNames.some(n => processLower.includes(n))) return true

  return false
}

// Check if a command is from a known development tool that should be shown
function isDevTool(cmd: string): boolean {
  const devTools = [
    'visual studio code',
    'vscode',
    'code.app',
    'cursor',
    'zed',
    'terminal',
    'iterm',
    'warp',
    'hyper',
    'docker',
    'podman',
    'orbstack',
  ]
  return devTools.some(tool => cmd.includes(tool))
}

export async function scanPorts(): Promise<PortInfo[]> {
  try {
    const { stdout } = await execAsync('lsof -i -P -n | grep LISTEN', {
      timeout: 10000,
    })

    const entries = parseLsofOutput(stdout)

    // Enrich each entry with additional data
    const enrichedEntries = await Promise.all(
      entries.map(async (entry) => {
        const [fullCommand, workingDirectory, stats] = await Promise.all([
          getProcessCommand(entry.pid),
          getWorkingDirectory(entry.pid),
          getProcessStats(entry.pid),
        ])

        const detected = detectFramework(entry.process, fullCommand || '')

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
        }
      })
    )
    
    // Filter out system/macOS processes
    const filteredEntries = enrichedEntries.filter(entry => {
      // Skip system processes
      if (isSystemProcess(entry.process, entry.user || '', entry.fullCommand)) {
        return false
      }
      return true
    })

    const result = PortInfoArraySchema.safeParse(filteredEntries)
    if (!result.success) {
      console.error('Port data validation failed:', result.error)
      return []
    }

    return result.data
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('Command failed') && error.message.includes('grep')) {
        return []
      }
      console.error('Port scanning error:', error.message)
    }
    return []
  }
}

export { getProcessCommand }
