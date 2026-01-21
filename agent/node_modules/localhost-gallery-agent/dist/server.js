// WebSocket server for the localhost agent
import { WebSocketServer, WebSocket } from 'ws';
import { AGENT_PORT, SCAN_INTERVAL_MS, ClientMessageSchema, } from './protocol.js';
import { scanPorts, scanSSHConnections, killProcess } from './scanner.js';
// Track active port PIDs for kill validation
let activePids = new Set();
// Track active SSH PIDs for kill validation
let activeSSHPids = new Set();
export function createServer() {
    let wss = null;
    let scanInterval = null;
    let isRunning = false;
    // Broadcast message to all connected clients
    function broadcast(message) {
        if (!wss)
            return;
        const data = JSON.stringify(message);
        for (const client of wss.clients) {
            if (client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        }
    }
    // Scan and broadcast ports
    async function scanAndBroadcastPorts() {
        try {
            const ports = await scanPorts();
            // Update active PIDs set
            activePids = new Set(ports.map(p => p.pid));
            const message = {
                type: 'ports',
                data: ports,
                timestamp: Date.now(),
            };
            broadcast(message);
        }
        catch (error) {
            console.error('Port scan error:', error);
        }
    }
    // Scan and broadcast SSH connections
    async function scanAndBroadcastSSH() {
        try {
            const connections = await scanSSHConnections();
            // Update active SSH PIDs set
            activeSSHPids = new Set(connections.map(c => c.pid));
            const message = {
                type: 'ssh',
                data: connections,
                timestamp: Date.now(),
            };
            broadcast(message);
        }
        catch (error) {
            console.error('SSH scan error:', error);
        }
    }
    // Scan and broadcast all data
    async function scanAndBroadcast() {
        await Promise.all([
            scanAndBroadcastPorts(),
            scanAndBroadcastSSH(),
        ]);
    }
    // Handle incoming client message
    async function handleMessage(ws, data) {
        try {
            const parsed = JSON.parse(data);
            const result = ClientMessageSchema.safeParse(parsed);
            if (!result.success) {
                console.error('Invalid message:', result.error);
                return;
            }
            const message = result.data;
            switch (message.type) {
                case 'ping': {
                    const pong = {
                        type: 'pong',
                        timestamp: Date.now(),
                    };
                    ws.send(JSON.stringify(pong));
                    break;
                }
                case 'kill': {
                    // Combine port and SSH PIDs for kill validation
                    const allActivePids = new Set([...activePids, ...activeSSHPids]);
                    const { success, message: resultMessage } = await killProcess(message.pid, allActivePids);
                    const response = {
                        type: 'kill_result',
                        success,
                        message: resultMessage,
                        pid: message.pid,
                    };
                    ws.send(JSON.stringify(response));
                    // Trigger immediate rescan after kill
                    if (success) {
                        setTimeout(scanAndBroadcast, 500);
                    }
                    break;
                }
            }
        }
        catch (error) {
            console.error('Message handling error:', error);
        }
    }
    function start() {
        if (isRunning) {
            console.log('Server already running');
            return;
        }
        // Bind only to localhost (127.0.0.1) for security
        wss = new WebSocketServer({
            host: '127.0.0.1',
            port: AGENT_PORT,
        });
        wss.on('connection', (ws) => {
            console.log('Client connected');
            // Send initial port data
            scanAndBroadcast();
            ws.on('message', (data) => {
                handleMessage(ws, data.toString());
            });
            ws.on('close', () => {
                console.log('Client disconnected');
            });
            ws.on('error', (error) => {
                console.error('WebSocket error:', error);
            });
        });
        wss.on('error', (error) => {
            console.error('Server error:', error);
        });
        // Start periodic scanning
        scanInterval = setInterval(scanAndBroadcast, SCAN_INTERVAL_MS);
        // Initial scan
        scanAndBroadcast();
        isRunning = true;
        console.log(`Localhost agent running on ws://127.0.0.1:${AGENT_PORT}`);
        console.log('Scanning ports every 3 seconds...');
    }
    function stop() {
        if (!isRunning)
            return;
        if (scanInterval) {
            clearInterval(scanInterval);
            scanInterval = null;
        }
        if (wss) {
            // Close all connections
            for (const client of wss.clients) {
                client.close();
            }
            wss.close();
            wss = null;
        }
        isRunning = false;
        console.log('Server stopped');
    }
    return { start, stop };
}
//# sourceMappingURL=server.js.map