import { config } from "../config";

export interface TtydSession {
  id: string;
  port: number;
  pid: number;
  tmuxSession: string;
  startedAt: Date;
  connections: number;
}

const activeSessions = new Map<string, TtydSession>();

/**
 * Finds the next available port in the configured range by checking
 * which ports are already claimed by active sessions.
 */
export function allocatePort(): number {
  const { start, end } = config.ttyd.portRange;
  const usedPorts = new Set([...activeSessions.values()].map((s) => s.port));

  for (let port = start; port <= end; port++) {
    if (!usedPorts.has(port)) return port;
  }
  throw new Error(
    `No available ports in range ${start}-${end} (${activeSessions.size} active sessions)`
  );
}

/**
 * Spawns a new ttyd process serving a tmux session. The tmux session
 * name is derived from the session id so multiple clients connecting
 * to the same ttyd instance share the terminal view.
 */
export function createTtydSession(id: string): TtydSession {
  if (activeSessions.has(id)) {
    throw new Error(`Session ${id} already exists`);
  }
  if (activeSessions.size >= config.ttyd.maxSessions) {
    throw new Error(
      `Max concurrent sessions reached (${config.ttyd.maxSessions})`
    );
  }

  const port = allocatePort();
  const tmuxSession = `issuectl-${id}`;

  // In a real implementation this spawns ttyd + tmux via child_process.
  // The test fixture records intent without spawning actual processes.
  const session: TtydSession = {
    id,
    port,
    pid: Math.floor(Math.random() * 90000) + 10000,
    tmuxSession,
    startedAt: new Date(),
    connections: 0,
  };

  activeSessions.set(id, session);
  return session;
}

export function getSession(id: string): TtydSession | undefined {
  return activeSessions.get(id);
}

export function listSessions(): TtydSession[] {
  return [...activeSessions.values()];
}

export function endSession(id: string): boolean {
  return activeSessions.delete(id);
}

/**
 * Reconciles tracked sessions against running processes.
 * Removes sessions whose pid is no longer alive — handles crashes
 * and ungraceful shutdowns so ports can be reclaimed.
 */
export function reconcile(alivePids: Set<number>): string[] {
  const reaped: string[] = [];
  for (const [id, session] of activeSessions) {
    if (!alivePids.has(session.pid)) {
      activeSessions.delete(id);
      reaped.push(id);
    }
  }
  return reaped;
}

export function clearAll(): void {
  activeSessions.clear();
}
