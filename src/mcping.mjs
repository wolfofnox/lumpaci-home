// Minecraft Server List Ping (SLP) — direct protocol-level status check.
// Speaks the Java Edition status handshake so we can verify a server is
// truly accepting connections even when Crafty's internal ping is broken.

import net from 'node:net';

function writeVarInt(value) {
  const bytes = [];
  let v = value >>> 0;
  do {
    let byte = v & 0x7F;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    bytes.push(byte);
  } while (v !== 0);
  return Buffer.from(bytes);
}

function readVarInt(buffer, offset) {
  let value = 0;
  let shift = 0;
  let pos = offset;
  while (pos < buffer.length) {
    const byte = buffer[pos];
    pos += 1;
    value |= (byte & 0x7F) << shift;
    if ((byte & 0x80) === 0) return { value: value >>> 0, bytes: pos - offset };
    shift += 7;
    if (shift > 35) throw new Error('VarInt too long');
  }
  throw new Error('Incomplete VarInt'); // need more data
}

/**
 * Ping a Minecraft server. Resolves with the status JSON
 * ({ version: { name }, players: { online, max } }) or null on failure.
 */
export function mcPing(host, port, { timeoutMs = 4000, protocolVersion = 767 } = {}) {
  return new Promise((resolve) => {
    let buffer = Buffer.alloc(0);
    let settled = false;
    const socket = net.connect({ host, port });
    socket.setTimeout(timeoutMs);

    const finish = (result) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.on('connect', () => {
      const hostBuf = Buffer.from(host, 'utf8');
      const handshakeBody = Buffer.concat([
        writeVarInt(0x00),              // packet id: handshake
        writeVarInt(protocolVersion),  // protocol version (servers tolerate mismatch for status)
        writeVarInt(hostBuf.length),
        hostBuf,
        Buffer.from([(port >> 8) & 0xFF, port & 0xFF]),
        writeVarInt(0x01),              // next state: status
      ]);
      const statusBody = writeVarInt(0x00); // packet id: status request
      socket.write(Buffer.concat([
        writeVarInt(handshakeBody.length), handshakeBody,
        writeVarInt(statusBody.length), statusBody,
      ]));
    });

    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      try {
        const total = readVarInt(buffer, 0);
        if (buffer.length < total.bytes + total.value) return; // wait for the full packet
        const packet = buffer.subarray(total.bytes, total.bytes + total.value);
        const packetId = readVarInt(packet, 0);
        if (packetId.value !== 0x00) return finish(null); // unexpected response
        const jsonLen = readVarInt(packet, packetId.bytes);
        const jsonBuf = packet.subarray(packetId.bytes + jsonLen.bytes);
        finish(JSON.parse(jsonBuf.toString('utf8')));
      } catch (err) {
        if (err.message === 'Incomplete VarInt') return; // wait for more data
        finish(null);
      }
    });

    socket.on('timeout', () => finish(null));
    socket.on('error', () => finish(null));
  });
}

/** Parse "host", "host:port", or "host:port" with SRV-less defaults. */
export function parseHostPort(address, defaultPort = 25565) {
  if (!address || typeof address !== 'string') return null;
  const trimmed = address.trim();
  if (!trimmed) return null;
  // IPv6 in brackets: [::1]:25565
  const bracketMatch = trimmed.match(/^\[(.+)\](?::(\d+))?$/);
  if (bracketMatch) return { host: bracketMatch[1], port: Number(bracketMatch[2] || defaultPort) };
  const parts = trimmed.split(':');
  if (parts.length === 2 && parts[0] && /^\d+$/.test(parts[1])) return { host: parts[0], port: Number(parts[1]) };
  if (parts.length === 1) return { host: parts[0], port: defaultPort };
  return null;
}
