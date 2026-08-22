const db = require('../config/database');

const COLLECTION = 'activity_logs';

const ActivityLog = {
  log(action, description, actor = {}, meta = {}) {
    return db.insertOne(COLLECTION, {
      action,
      description,
      actorId: actor.id || null,
      actorName: actor.name || 'System',
      actorRole: actor.role || 'system',
      meta
    });
  },

  findRecent(limit = 30) {
    const list = db.getCollection(COLLECTION);
    return [...list]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },

  count(query = {}) {
    return db.count(COLLECTION, query);
  }
};

module.exports = ActivityLog;
