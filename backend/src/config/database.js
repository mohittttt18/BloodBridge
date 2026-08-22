const fs = require('fs');
const path = require('path');

const dataDir = path.resolve(__dirname, '../../data');
const dataFilePath = process.env.DATA_FILE 
  ? path.resolve(__dirname, '../../', process.env.DATA_FILE)
  : path.join(dataDir, 'bloodbridge.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const defaultSchema = {
  users: [],
  inventory: [],
  requests: [],
  notifications: [],
  activity_logs: []
};

class Database {
  constructor() {
    this.filePath = dataFilePath;
    this.data = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        return { ...defaultSchema, ...JSON.parse(raw) };
      }
    } catch (err) {
      console.error('Error reading database file, initializing default:', err.message);
    }
    const initial = { ...defaultSchema };
    this.save(initial);
    return initial;
  }

  save(data = this.data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error persisting database:', err.message);
    }
  }

  getCollection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  find(collectionName, query = {}) {
    const list = this.getCollection(collectionName);
    return list.filter(item => {
      for (const [key, val] of Object.entries(query)) {
        if (typeof val === 'function') {
          if (!val(item[key])) return false;
        } else if (typeof val === 'object' && val !== null) {
          if (val.$in && !val.$in.includes(item[key])) return false;
          if (val.$ne && item[key] === val.$ne) return false;
          if (val.$gt && !(item[key] > val.$gt)) return false;
          if (val.$gte && !(item[key] >= val.$gte)) return false;
          if (val.$lt && !(item[key] < val.$lt)) return false;
          if (val.$lte && !(item[key] <= val.$lte)) return false;
          if (val.$regex && !new RegExp(val.$regex, val.$options || 'i').test(item[key])) return false;
        } else {
          if (item[key] !== val) return false;
        }
      }
      return true;
    });
  }

  findOne(collectionName, query = {}) {
    const results = this.find(collectionName, query);
    return results.length > 0 ? { ...results[0] } : null;
  }

  findById(collectionName, id) {
    return this.findOne(collectionName, { id });
  }

  insertOne(collectionName, doc) {
    const col = this.getCollection(collectionName);
    const newDoc = {
      id: doc.id || ('id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9)),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    col.push(newDoc);
    this.save();
    return { ...newDoc };
  }

  insertMaMaharashtra(collectionName, docs) {
    const col = this.getCollection(collectionName);
    const created = docs.map(doc => ({
      id: doc.id || ('id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9)),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    }));
    col.push(...created);
    this.save();
    return created;
  }

  updateOne(collectionName, query, updates) {
    const col = this.getCollection(collectionName);
    const index = col.findIndex(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    });

    if (index === -1) return null;

    col[index] = {
      ...col[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return { ...col[index] };
  }

  updateById(collectionName, id, updates) {
    return this.updateOne(collectionName, { id }, updates);
  }

  deleteOne(collectionName, query) {
    const col = this.getCollection(collectionName);
    const index = col.findIndex(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    });

    if (index === -1) return false;
    col.splice(index, 1);
    this.save();
    return true;
  }

  deleteById(collectionName, id) {
    return this.deleteOne(collectionName, { id });
  }

  count(collectionName, query = {}) {
    return this.find(collectionName, query).length;
  }

  clear(collectionName) {
    this.data[collectionName] = [];
    this.save();
  }
}

const db = new Database();
module.exports = db;