import { getSession } from "./session-manager";

export interface ConnectionStats {
  sessionId: string;
  clientId: string;
  connectedAt: Date;
  framesReceived: number;
  framesSent: number;
  bytesReceived: number;
  bytesSent: number;
  backpressureEvents: number;
}

const BACKPRESSURE_THRESHOLD = 1024 * 1024; // 1 MB

const activeConnections = new Map<string, ConnectionStats>();

/**
 * Registers a new WebSocket connection to a ttyd session.
 * Multiple connections to the same session share the terminal view
 * via the underlying tmux session — this is what enables concurrent
 * viewing of the same deployment terminal.
 */
export function connect(sessionId: string, clientId: string): ConnectionStats {
  const session = getSession(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  const connKey = `${sessionId}:${clientId}`;
  if (activeConnections.has(connKey)) {
    throw new Error(`Client ${clientId} already connected to ${sessionId}`);
  }

  const stats: ConnectionStats = {
    sessionId,
    clientId,
    connectedAt: new Date(),
    framesReceived: 0,
    framesSent: 0,
    bytesReceived: 0,
    bytesSent: 0,
    backpressureEvents: 0,
  };

  activeConnections.set(connKey, stats);
  session.connections++;
  return stats;
}

export function disconnect(sessionId: string, clientId: string): boolean {
  const connKey = `${sessionId}:${clientId}`;
  const removed = activeConnections.delete(connKey);
  if (removed) {
    const session = getSession(sessionId);
    if (session) session.connections--;
  }
  return removed;
}

/**
 * Simulates forwarding a WebSocket frame from upstream (ttyd) to a
 * connected client. Applies back-pressure: if the send buffer would
 * exceed 1 MB, the frame is dropped and a backpressure event is
 * recorded instead of queueing unboundedly.
 */
export function forwardFrame(
  sessionId: string,
  clientId: string,
  frameSize: number
): { delivered: boolean; backpressure: boolean } {
  const connKey = `${sessionId}:${clientId}`;
  const stats = activeConnections.get(connKey);
  if (!stats) {
    throw new Error(`No active connection for ${connKey}`);
  }

  const pendingBytes = stats.bytesSent - stats.bytesReceived;
  if (pendingBytes > BACKPRESSURE_THRESHOLD) {
    stats.backpressureEvents++;
    return { delivered: false, backpressure: true };
  }

  stats.framesSent++;
  stats.bytesSent += frameSize;
  return { delivered: true, backpressure: false };
}

export function getConnectionsForSession(sessionId: string): ConnectionStats[] {
  return [...activeConnections.values()].filter(
    (c) => c.sessionId === sessionId
  );
}

export function clearAllConnections(): void {
  activeConnections.clear();
}
