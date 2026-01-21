import { z } from 'zod';
export declare const ServiceCategorySchema: z.ZodEnum<["frontend", "backend", "database", "tool", "other"]>;
export type ServiceCategory = z.infer<typeof ServiceCategorySchema>;
export declare const PortInfoSchema: z.ZodObject<{
    port: z.ZodNumber;
    pid: z.ZodNumber;
    process: z.ZodString;
    command: z.ZodOptional<z.ZodString>;
    fullCommand: z.ZodOptional<z.ZodString>;
    detectedName: z.ZodOptional<z.ZodString>;
    detectedType: z.ZodOptional<z.ZodString>;
    serviceCategory: z.ZodOptional<z.ZodEnum<["frontend", "backend", "database", "tool", "other"]>>;
    workingDirectory: z.ZodOptional<z.ZodString>;
    projectName: z.ZodOptional<z.ZodString>;
    memoryUsage: z.ZodOptional<z.ZodString>;
    cpuUsage: z.ZodOptional<z.ZodString>;
    startTime: z.ZodOptional<z.ZodString>;
    user: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    port: number;
    pid: number;
    process: string;
    command?: string | undefined;
    fullCommand?: string | undefined;
    detectedName?: string | undefined;
    detectedType?: string | undefined;
    serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
    workingDirectory?: string | undefined;
    projectName?: string | undefined;
    memoryUsage?: string | undefined;
    cpuUsage?: string | undefined;
    startTime?: string | undefined;
    user?: string | undefined;
}, {
    port: number;
    pid: number;
    process: string;
    command?: string | undefined;
    fullCommand?: string | undefined;
    detectedName?: string | undefined;
    detectedType?: string | undefined;
    serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
    workingDirectory?: string | undefined;
    projectName?: string | undefined;
    memoryUsage?: string | undefined;
    cpuUsage?: string | undefined;
    startTime?: string | undefined;
    user?: string | undefined;
}>;
export type PortInfo = z.infer<typeof PortInfoSchema>;
export declare const SSHTunnelSchema: z.ZodObject<{
    localPort: z.ZodNumber;
    remoteHost: z.ZodString;
    remotePort: z.ZodNumber;
    direction: z.ZodEnum<["local", "remote"]>;
}, "strip", z.ZodTypeAny, {
    localPort: number;
    remoteHost: string;
    remotePort: number;
    direction: "local" | "remote";
}, {
    localPort: number;
    remoteHost: string;
    remotePort: number;
    direction: "local" | "remote";
}>;
export type SSHTunnel = z.infer<typeof SSHTunnelSchema>;
export declare const SSHConnectionSchema: z.ZodObject<{
    pid: z.ZodNumber;
    remoteHost: z.ZodString;
    remoteUser: z.ZodOptional<z.ZodString>;
    remotePort: z.ZodOptional<z.ZodNumber>;
    localPort: z.ZodOptional<z.ZodNumber>;
    tunnels: z.ZodArray<z.ZodObject<{
        localPort: z.ZodNumber;
        remoteHost: z.ZodString;
        remotePort: z.ZodNumber;
        direction: z.ZodEnum<["local", "remote"]>;
    }, "strip", z.ZodTypeAny, {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }, {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }>, "many">;
    startTime: z.ZodOptional<z.ZodString>;
    uptime: z.ZodOptional<z.ZodString>;
    command: z.ZodString;
    remoteIp: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    pid: number;
    command: string;
    remoteHost: string;
    tunnels: {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }[];
    startTime?: string | undefined;
    localPort?: number | undefined;
    remotePort?: number | undefined;
    remoteUser?: string | undefined;
    uptime?: string | undefined;
    remoteIp?: string | undefined;
}, {
    pid: number;
    command: string;
    remoteHost: string;
    tunnels: {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }[];
    startTime?: string | undefined;
    localPort?: number | undefined;
    remotePort?: number | undefined;
    remoteUser?: string | undefined;
    uptime?: string | undefined;
    remoteIp?: string | undefined;
}>;
export type SSHConnection = z.infer<typeof SSHConnectionSchema>;
export declare const SSHConnectionArraySchema: z.ZodArray<z.ZodObject<{
    pid: z.ZodNumber;
    remoteHost: z.ZodString;
    remoteUser: z.ZodOptional<z.ZodString>;
    remotePort: z.ZodOptional<z.ZodNumber>;
    localPort: z.ZodOptional<z.ZodNumber>;
    tunnels: z.ZodArray<z.ZodObject<{
        localPort: z.ZodNumber;
        remoteHost: z.ZodString;
        remotePort: z.ZodNumber;
        direction: z.ZodEnum<["local", "remote"]>;
    }, "strip", z.ZodTypeAny, {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }, {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }>, "many">;
    startTime: z.ZodOptional<z.ZodString>;
    uptime: z.ZodOptional<z.ZodString>;
    command: z.ZodString;
    remoteIp: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    pid: number;
    command: string;
    remoteHost: string;
    tunnels: {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }[];
    startTime?: string | undefined;
    localPort?: number | undefined;
    remotePort?: number | undefined;
    remoteUser?: string | undefined;
    uptime?: string | undefined;
    remoteIp?: string | undefined;
}, {
    pid: number;
    command: string;
    remoteHost: string;
    tunnels: {
        localPort: number;
        remoteHost: string;
        remotePort: number;
        direction: "local" | "remote";
    }[];
    startTime?: string | undefined;
    localPort?: number | undefined;
    remotePort?: number | undefined;
    remoteUser?: string | undefined;
    uptime?: string | undefined;
    remoteIp?: string | undefined;
}>, "many">;
export declare const PortsMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"ports">;
    data: z.ZodArray<z.ZodObject<{
        port: z.ZodNumber;
        pid: z.ZodNumber;
        process: z.ZodString;
        command: z.ZodOptional<z.ZodString>;
        fullCommand: z.ZodOptional<z.ZodString>;
        detectedName: z.ZodOptional<z.ZodString>;
        detectedType: z.ZodOptional<z.ZodString>;
        serviceCategory: z.ZodOptional<z.ZodEnum<["frontend", "backend", "database", "tool", "other"]>>;
        workingDirectory: z.ZodOptional<z.ZodString>;
        projectName: z.ZodOptional<z.ZodString>;
        memoryUsage: z.ZodOptional<z.ZodString>;
        cpuUsage: z.ZodOptional<z.ZodString>;
        startTime: z.ZodOptional<z.ZodString>;
        user: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }, {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }>, "many">;
    timestamp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "ports";
    data: {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }[];
    timestamp: number;
}, {
    type: "ports";
    data: {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }[];
    timestamp: number;
}>;
export declare const SSHMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"ssh">;
    data: z.ZodArray<z.ZodObject<{
        pid: z.ZodNumber;
        remoteHost: z.ZodString;
        remoteUser: z.ZodOptional<z.ZodString>;
        remotePort: z.ZodOptional<z.ZodNumber>;
        localPort: z.ZodOptional<z.ZodNumber>;
        tunnels: z.ZodArray<z.ZodObject<{
            localPort: z.ZodNumber;
            remoteHost: z.ZodString;
            remotePort: z.ZodNumber;
            direction: z.ZodEnum<["local", "remote"]>;
        }, "strip", z.ZodTypeAny, {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }, {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }>, "many">;
        startTime: z.ZodOptional<z.ZodString>;
        uptime: z.ZodOptional<z.ZodString>;
        command: z.ZodString;
        remoteIp: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }, {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }>, "many">;
    timestamp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "ssh";
    data: {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }[];
    timestamp: number;
}, {
    type: "ssh";
    data: {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }[];
    timestamp: number;
}>;
export type SSHMessage = z.infer<typeof SSHMessageSchema>;
export declare const KillResultMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"kill_result">;
    success: z.ZodBoolean;
    message: z.ZodString;
    pid: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    message: string;
    type: "kill_result";
    pid: number;
    success: boolean;
}, {
    message: string;
    type: "kill_result";
    pid: number;
    success: boolean;
}>;
export declare const PongMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"pong">;
    timestamp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "pong";
    timestamp: number;
}, {
    type: "pong";
    timestamp: number;
}>;
export declare const ServerMessageSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    type: z.ZodLiteral<"ports">;
    data: z.ZodArray<z.ZodObject<{
        port: z.ZodNumber;
        pid: z.ZodNumber;
        process: z.ZodString;
        command: z.ZodOptional<z.ZodString>;
        fullCommand: z.ZodOptional<z.ZodString>;
        detectedName: z.ZodOptional<z.ZodString>;
        detectedType: z.ZodOptional<z.ZodString>;
        serviceCategory: z.ZodOptional<z.ZodEnum<["frontend", "backend", "database", "tool", "other"]>>;
        workingDirectory: z.ZodOptional<z.ZodString>;
        projectName: z.ZodOptional<z.ZodString>;
        memoryUsage: z.ZodOptional<z.ZodString>;
        cpuUsage: z.ZodOptional<z.ZodString>;
        startTime: z.ZodOptional<z.ZodString>;
        user: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }, {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }>, "many">;
    timestamp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "ports";
    data: {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }[];
    timestamp: number;
}, {
    type: "ports";
    data: {
        port: number;
        pid: number;
        process: string;
        command?: string | undefined;
        fullCommand?: string | undefined;
        detectedName?: string | undefined;
        detectedType?: string | undefined;
        serviceCategory?: "frontend" | "backend" | "database" | "tool" | "other" | undefined;
        workingDirectory?: string | undefined;
        projectName?: string | undefined;
        memoryUsage?: string | undefined;
        cpuUsage?: string | undefined;
        startTime?: string | undefined;
        user?: string | undefined;
    }[];
    timestamp: number;
}>, z.ZodObject<{
    type: z.ZodLiteral<"ssh">;
    data: z.ZodArray<z.ZodObject<{
        pid: z.ZodNumber;
        remoteHost: z.ZodString;
        remoteUser: z.ZodOptional<z.ZodString>;
        remotePort: z.ZodOptional<z.ZodNumber>;
        localPort: z.ZodOptional<z.ZodNumber>;
        tunnels: z.ZodArray<z.ZodObject<{
            localPort: z.ZodNumber;
            remoteHost: z.ZodString;
            remotePort: z.ZodNumber;
            direction: z.ZodEnum<["local", "remote"]>;
        }, "strip", z.ZodTypeAny, {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }, {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }>, "many">;
        startTime: z.ZodOptional<z.ZodString>;
        uptime: z.ZodOptional<z.ZodString>;
        command: z.ZodString;
        remoteIp: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }, {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }>, "many">;
    timestamp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "ssh";
    data: {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }[];
    timestamp: number;
}, {
    type: "ssh";
    data: {
        pid: number;
        command: string;
        remoteHost: string;
        tunnels: {
            localPort: number;
            remoteHost: string;
            remotePort: number;
            direction: "local" | "remote";
        }[];
        startTime?: string | undefined;
        localPort?: number | undefined;
        remotePort?: number | undefined;
        remoteUser?: string | undefined;
        uptime?: string | undefined;
        remoteIp?: string | undefined;
    }[];
    timestamp: number;
}>, z.ZodObject<{
    type: z.ZodLiteral<"kill_result">;
    success: z.ZodBoolean;
    message: z.ZodString;
    pid: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    message: string;
    type: "kill_result";
    pid: number;
    success: boolean;
}, {
    message: string;
    type: "kill_result";
    pid: number;
    success: boolean;
}>, z.ZodObject<{
    type: z.ZodLiteral<"pong">;
    timestamp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "pong";
    timestamp: number;
}, {
    type: "pong";
    timestamp: number;
}>]>;
export type PortsMessage = z.infer<typeof PortsMessageSchema>;
export type KillResultMessage = z.infer<typeof KillResultMessageSchema>;
export type PongMessage = z.infer<typeof PongMessageSchema>;
export type ServerMessage = z.infer<typeof ServerMessageSchema>;
export declare const KillRequestSchema: z.ZodObject<{
    type: z.ZodLiteral<"kill">;
    pid: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "kill";
    pid: number;
}, {
    type: "kill";
    pid: number;
}>;
export declare const PingRequestSchema: z.ZodObject<{
    type: z.ZodLiteral<"ping">;
}, "strip", z.ZodTypeAny, {
    type: "ping";
}, {
    type: "ping";
}>;
export declare const ClientMessageSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    type: z.ZodLiteral<"kill">;
    pid: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "kill";
    pid: number;
}, {
    type: "kill";
    pid: number;
}>, z.ZodObject<{
    type: z.ZodLiteral<"ping">;
}, "strip", z.ZodTypeAny, {
    type: "ping";
}, {
    type: "ping";
}>]>;
export type KillRequest = z.infer<typeof KillRequestSchema>;
export type PingRequest = z.infer<typeof PingRequestSchema>;
export type ClientMessage = z.infer<typeof ClientMessageSchema>;
export declare const AGENT_PORT = 9876;
export declare const SCAN_INTERVAL_MS = 3000;
export declare const PING_INTERVAL_MS = 30000;
//# sourceMappingURL=protocol.d.ts.map