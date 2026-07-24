const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

let isLocalDbActive = false;

const setLocalDbActive = (active) => {
  isLocalDbActive = active;
};

const getLocalDbActive = () => {
  return isLocalDbActive;
};

const generateId = () => {
  return Math.random().toString(36).substring(2, 11) + Math.random().toString(36).substring(2, 11);
};

class MockQuery {
  constructor(results, modelName) {
    this.results = JSON.parse(JSON.stringify(results));
    this.modelName = modelName;
  }

  populate(pathName, fields) {
    const isArray = Array.isArray(this.results);
    const list = isArray ? this.results : [this.results].filter(Boolean);

    list.forEach((item) => {
      if (pathName === 'restaurantId' && item.restaurantId) {
        const Restaurant = require('../models/Restaurant');
        const refId = typeof item.restaurantId === 'object' ? item.restaurantId._id : item.restaurantId;
        const ref = Restaurant.findByIdSync(refId);
        if (ref) {
          if (fields) {
            const keys = fields.split(' ');
            const filtered = {};
            keys.forEach((k) => {
              if (ref[k] !== undefined) filtered[k] = ref[k];
            });
            item.restaurantId = { _id: ref._id, ...filtered };
          } else {
            item.restaurantId = ref;
          }
        }
      }

      if (pathName === 'userId' && item.userId) {
        const User = require('../models/User');
        const refId = typeof item.userId === 'object' ? item.userId._id : item.userId;
        const ref = User.findByIdSync(refId);
        if (ref) {
          if (fields) {
            const keys = fields.split(' ');
            const filtered = {};
            keys.forEach((k) => {
              if (ref[k] !== undefined) filtered[k] = ref[k];
            });
            item.userId = { _id: ref._id, ...filtered };
          } else {
            item.userId = ref;
          }
        }
      }
    });

    if (!isArray && list.length > 0) {
      this.results = list[0];
    }

    return this;
  }

  select(fields) {
    // No-op for file DB — password is always present in the JSON store
    // This just allows Mongoose-style chaining like .select('+password')
    return this;
  }

  sort(criteria) {
    if (criteria && criteria.createdAt === -1 && Array.isArray(this.results)) {
      this.results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return this;
  }

  then(onfulfilled, onrejected) {
    // Attach instance methods before resolving
    const attachMethods = (result) => {
      if (result && this.modelName === 'User') {
        const bcryptLib = require('bcryptjs');
        result.comparePassword = async function (enteredPassword) {
          return await bcryptLib.compare(enteredPassword, this.password);
        };
      }
      return result;
    };

    if (Array.isArray(this.results)) {
      this.results.forEach(attachMethods);
    } else {
      attachMethods(this.results);
    }

    return Promise.resolve(this.results).then(onfulfilled, onrejected);
  }
}

class MockModel {
  constructor(name) {
    this.name = name;
    this.dbPath = path.join(__dirname, `../../data/${name.toLowerCase()}s.json`);
    this.ensureDirectory();

    const self = this;
    
    // Class Constructor definition returned as model instance
    function ModelConstructor(data = {}) {
      Object.assign(this, data);
      
      this.save = async function() {
        const fields = { ...this };
        delete fields.save;
        delete fields.comparePassword;
        const saved = await self.create(fields);
        // Sync generated fields back to instance
        Object.assign(this, saved);
        return this;
      };

      if (self.name === 'User') {
        this.comparePassword = async function (enteredPassword) {
          return await bcrypt.compare(enteredPassword, this.password);
        };
      }
    }

    // Attach all core prototype methods to constructor as static properties
    const methods = Object.getOwnPropertyNames(MockModel.prototype);
    methods.forEach((m) => {
      if (m !== 'constructor') {
        ModelConstructor[m] = this[m].bind(this);
      }
    });

    return ModelConstructor;
  }

  ensureDirectory() {
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  read() {
    if (!fs.existsSync(this.dbPath)) {
      return [];
    }
    try {
      return JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
    } catch (e) {
      return [];
    }
  }

  write(data) {
    fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2), 'utf8');
  }

  findByIdSync(id) {
    const items = this.read();
    return items.find((item) => item._id === id.toString()) || null;
  }

  async find(query = {}) {
    let items = this.read();

    Object.keys(query).forEach((key) => {
      const val = query[key];
      if (val !== undefined && typeof val !== 'object') {
        items = items.filter((item) => item[key] && item[key].toString() === val.toString());
      }
    });

    return new MockQuery(items, this.name);
  }

  findOne(query = {}) {
    let items = this.read();
    
    Object.keys(query).forEach((key) => {
      const val = query[key];
      if (val !== undefined && typeof val !== 'object') {
        items = items.filter((item) => item[key] && item[key].toString() === val.toString());
      }
    });

    const result = items[0] || null;
    return new MockQuery(result, this.name);
  }

  async findById(id) {
    const items = this.read();
    const result = items.find((item) => item._id === id.toString()) || null;
    return new MockQuery(result, this.name);
  }

  async create(data) {
    const items = this.read();
    const isArray = Array.isArray(data);
    const dataList = isArray ? data : [data];
    const createdItems = [];

    for (let fields of dataList) {
      const newItem = {
        _id: generateId(),
        createdAt: new Date().toISOString(),
        ...fields,
      };

      if (this.name === 'User' && newItem.password) {
        const salt = await bcrypt.genSalt(10);
        newItem.password = await bcrypt.hash(newItem.password, salt);
      }

      items.push(newItem);
      createdItems.push(newItem);
    }

    this.write(items);
    
    // Add instance method helper for returned users
    if (this.name === 'User') {
      createdItems.forEach(item => {
        item.comparePassword = async function (enteredPassword) {
          return await bcrypt.compare(enteredPassword, this.password);
        };
      });
    }

    return isArray ? createdItems : createdItems[0];
  }

  async insertMany(dataList) {
    return await this.create(dataList);
  }

  async findByIdAndUpdate(id, updateData, options = {}) {
    const items = this.read();
    const idx = items.findIndex((item) => item._id === id.toString());
    if (idx === -1) return null;

    items[idx] = {
      ...items[idx],
      ...updateData,
    };

    this.write(items);
    return items[idx];
  }

  async findByIdAndDelete(id) {
    const items = this.read();
    const idx = items.findIndex((item) => item._id === id.toString());
    if (idx === -1) return null;

    const removed = items[idx];
    const newItems = items.filter((item) => item._id !== id.toString());
    this.write(newItems);
    return removed;
  }

  async deleteMany(query = {}) {
    let items = this.read();
    const initialLength = items.length;

    Object.keys(query).forEach((key) => {
      const val = query[key];
      if (val !== undefined && typeof val !== 'object') {
        items = items.filter((item) => !item[key] || item[key].toString() !== val.toString());
      }
    });

    this.write(items);
    return { deletedCount: initialLength - items.length };
  }

  async countDocuments(query = {}) {
    const qRes = await this.find(query);
    return qRes.results.length;
  }

  async aggregate(pipeline = []) {
    const items = this.read();
    const groupStage = pipeline.find((stage) => stage.$group);
    if (groupStage && groupStage.$group._id === '$status') {
      const statusCounts = {};
      items.forEach((order) => {
        const st = order.status || 'Placed';
        statusCounts[st] = (statusCounts[st] || 0) + 1;
      });
      return Object.entries(statusCounts).map(([status, count]) => ({
        _id: status,
        count,
      }));
    }
    return [];
  }
}

module.exports = {
  MockModel,
  getLocalDbActive,
  setLocalDbActive,
};
