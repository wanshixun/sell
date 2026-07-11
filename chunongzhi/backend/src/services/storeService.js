const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..', '..', '..');
const dataDir = path.join(rootDir, 'data');
const dataFiles = {
  products: path.join(dataDir, 'products.json'),
  orders: path.join(dataDir, 'orders.json'),
  users: path.join(dataDir, 'users.json'),
  categories: path.join(dataDir, 'categories.json')
};

function ensureDataFiles() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFiles.products)) {
    fs.writeFileSync(dataFiles.products, JSON.stringify([
      { id: 1, name: '散养土鸡蛋 30枚', desc: '林下散养，蛋黄橙黄，无抗无激素', price: 68, tag: '热卖', emoji: '🥚', category: '禽蛋', stock: 20 },
      { id: 2, name: '有机菠菜 500g', desc: '有机认证，当日采摘，清脆甘甜', price: 12.9, tag: '有机', emoji: '🥬', category: '叶菜', stock: 30 },
      { id: 3, name: '五常稻花香大米 5kg', desc: '正宗五常产地，颗粒饱满，饭香浓郁', price: 89, tag: '产地直供', emoji: '🌾', category: '粮油', stock: 15 },
      { id: 4, name: '散养土鸡 1.2kg', desc: '足龄散养，肉质紧实，适合煲汤', price: 138, tag: '鲜宰', emoji: '🐔', category: '肉类', stock: 10 }
    ], null, 2));
  }
  if (!fs.existsSync(dataFiles.orders)) {
    fs.writeFileSync(dataFiles.orders, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(dataFiles.users)) {
    fs.writeFileSync(dataFiles.users, JSON.stringify([{ id: 1, username: 'admin', password: '123456', role: 'admin' }], null, 2));
  }
  if (!fs.existsSync(dataFiles.categories)) {
    fs.writeFileSync(dataFiles.categories, JSON.stringify([
      { id: 1, name: '叶菜', icon: '🥬', desc: '新鲜叶菜' },
      { id: 2, name: '果菜', icon: '🍅', desc: '时令果菜' },
      { id: 3, name: '根茎', icon: '🥕', desc: '根茎类农产品' },
      { id: 4, name: '水果', icon: '🍎', desc: '应季水果' },
      { id: 5, name: '粮油', icon: '🌾', desc: '五谷粮油' },
      { id: 6, name: '禽蛋', icon: '🥚', desc: '散养禽蛋' },
      { id: 7, name: '干货', icon: '🍄', desc: '干货类' },
      { id: 8, name: '肉类', icon: '🥩', desc: '优选肉类' },
      { id: 9, name: '冷链', icon: '🧊', desc: '冷链配送' }
    ], null, 2));
  }
}

function readJson(filePath, fallback) {
  try { return JSON.parse(fs.readFileSync(filePath, 'utf8')); } catch (error) { return fallback; }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function makeId() {
  return Date.now();
}

module.exports = {
  ensureDataFiles,
  readJson,
  writeJson,
  dataFiles,
  makeId,
  readProducts: () => readJson(dataFiles.products, []),
  writeProducts: (items) => writeJson(dataFiles.products, items),
  readOrders: () => readJson(dataFiles.orders, []),
  writeOrders: (items) => writeJson(dataFiles.orders, items),
  readUsers: () => readJson(dataFiles.users, []),
  writeUsers: (items) => writeJson(dataFiles.users, items),
  readCategories: () => readJson(dataFiles.categories, []),
  writeCategories: (items) => writeJson(dataFiles.categories, items)
};
