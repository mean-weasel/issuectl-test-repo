import { config } from "../config";

export interface TtydOptions {
  port?: number;
  shell?: string;
  readOnly?: boolean;
}

export function launchTtyd(options: TtydOptions = {}) {
  const port = options.port ?? config.port + 1;
  const shell = options.shell ?? "/bin/bash";
  const readOnly = options.readOnly ?? false;

  return {
    pid: process.pid,
    port,
    shell,
    readOnly,
    url: `http://localhost:${port}`,
    embedUrl: `http://localhost:${port}/embed`,
  };
}

export function stopTtyd(pid: number) {
  return { pid, stopped: true };
}
