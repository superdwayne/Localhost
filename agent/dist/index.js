#!/usr/bin/env node
// CLI entry point for localhost-agent
import { createServer } from './server.js';
import { AGENT_PORT } from './protocol.js';
console.log('');
console.log('  ╭─────────────────────────────────────╮');
console.log('  │                                     │');
console.log('  │   Localhost Agent                   │');
console.log('  │   ─────────────────                 │');
console.log('  │   Scanning local dev servers        │');
console.log('  │                                     │');
console.log('  ╰─────────────────────────────────────╯');
console.log('');
const server = createServer();
// Handle graceful shutdown
function shutdown(signal) {
    console.log(`\nReceived ${signal}, shutting down...`);
    server.stop();
    process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
// Handle uncaught errors
process.on('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
    server.stop();
    process.exit(1);
});
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
});
// Start the server
try {
    server.start();
    console.log('');
    console.log(`  Connect your dashboard to ws://localhost:${AGENT_PORT}`);
    console.log('  Press Ctrl+C to stop');
    console.log('');
}
catch (error) {
    if (error instanceof Error && error.message.includes('EADDRINUSE')) {
        console.error(`\nError: Port ${AGENT_PORT} is already in use.`);
        console.error('Another instance of localhost-agent may be running.');
        process.exit(1);
    }
    throw error;
}
//# sourceMappingURL=index.js.map