const db = require('../config/database');

const COLLECTION = 'notifications';

const Notification = {
  create(data) {
    return db.insertOne(COLLECTION, {
      userId: data.userId || null, // null for broadcast
      role: data.role || null, // 'donor', 'hospital', 'patient', 'admin', or 'all'
      title: data.title,
      message: data.message,
      type: data.type || 'info', // 'emergency', 'alert', 'success', 'info', 'matching'
      link: data.link || null,
      metadata: data.metadata || {},
      isRead: false
    });
  },

  findByUser(userId, role) {
    const list = db.getCollection(COLLECTION);
    return list.filter(n => {
      if (n.userId === userId) return true;
      if (!n.userId && (!n.role || n.role === role || n.role === 'all')) return true;
      return false;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  markAsRead(id) {
    return db.updateById(COLLECTION, id, { isRead: true });
  },

  markAllAsRead(userId, role) {
    const list = db.getCollection(COLLECTION);
    let count = 0;
    list.forEach(n => {
      if (n.userId === userId || (!n.userId && (!n.role || n.role === role || n.role === 'all'))) {
        if (!n.isRead) {
          n.isRead = true;
          count++;
        }
      }
    });
    if (count > 0) db.save();
    return count;
  },

  deleteById(id) {
    return db.deleteById(COLLECTION, id);
  }
};

module.exports = Notification;
