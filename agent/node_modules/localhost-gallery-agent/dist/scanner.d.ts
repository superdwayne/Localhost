import { type PortInfo, type SSHConnection } from './protocol.js';
export declare function scanPorts(): Promise<PortInfo[]>;
export declare function killProcess(pid: number, activePids: Set<number>): Promise<{
    success: boolean;
    message: string;
}>;
export declare function scanSSHConnections(): Promise<SSHConnection[]>;
//# sourceMappingURL=scanner.d.ts.map