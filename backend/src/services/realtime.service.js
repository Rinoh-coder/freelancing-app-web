const userStreams = new Map();

function getUserConnections(userId) {
  if (!userStreams.has(userId)) {
    userStreams.set(userId, new Set());
  }

  return userStreams.get(userId);
}

function writeEvent(res, event, payload) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

export const realtimeService = {
  isUserOnline(userId) {
    const connections = userStreams.get(Number(userId));
    return Boolean(connections && connections.size > 0);
  },

  getOnlineUserIds() {
    return [...userStreams.keys()];
  },

  getOnlineUserCount() {
    return userStreams.size;
  },

  register(userId, res) {
    const connections = getUserConnections(userId);
    connections.add(res);

    const heartbeat = setInterval(() => {
      res.write(': keep-alive\n\n');
    }, 25000);

    return () => {
      clearInterval(heartbeat);
      const currentConnections = userStreams.get(userId);
      if (!currentConnections) return;
      currentConnections.delete(res);
      if (currentConnections.size === 0) {
        userStreams.delete(userId);
      }
    };
  },

  publishToUser(userId, event, payload) {
    const connections = userStreams.get(userId);
    if (!connections || connections.size === 0) return;

    for (const res of connections) {
      writeEvent(res, event, payload);
    }
  },
};
