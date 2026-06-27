const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const POOL_FILE = path.join(DATA_DIR, 'pool.json');
const RANK_FILE = path.join(DATA_DIR, 'rank.json');

// 管理后台密码（可通过环境变量覆盖，默认 yangguchi2026）
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'yangguchi2026';

// 中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

// 确保数据文件存在
function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(POOL_FILE)) fs.writeFileSync(POOL_FILE, '{}', 'utf-8');
  if (!fs.existsSync(RANK_FILE)) fs.writeFileSync(RANK_FILE, '{}', 'utf-8');
}

function readJSON(filePath) {
  try { return JSON.parse(fs.readFileSync(filePath, 'utf-8')); }
  catch { return {}; }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ===== 公开 API（无需认证，所有人都可查看） =====

// 获取全部股票池数据
app.get('/api/pool', (req, res) => {
  const data = readJSON(POOL_FILE);
  res.json(data);
});

// 获取全部排行数据
app.get('/api/rank', (req, res) => {
  const data = readJSON(RANK_FILE);
  res.json(data);
});

// 获取网站配置（公开）
app.get('/api/config', (req, res) => {
  res.json({
    siteName: '养股池',
    version: '2.0.0',
    modes: [
      { id: 1, name: '低吸模式一', type: 'dixi' },
      { id: 2, name: '低吸模式二', type: 'dixi' },
      { id: 3, name: '追涨模式一', type: 'zhuizhang' },
      { id: 4, name: '追涨模式二', type: 'zhuizhang' },
      { id: 5, name: '追涨模式三', type: 'zhuizhang' }
    ]
  });
});

// ===== 管理 API（需要密码） =====

function checkAuth(req, res, next) {
  const password = req.body.password || req.headers['x-admin-password'] || req.query.password;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: '密码错误，无权限操作' });
  }
  next();
}

// 保存股票池数据
app.post('/api/pool', checkAuth, (req, res) => {
  try {
    writeJSON(POOL_FILE, req.body.data);
    res.json({ success: true, message: '股票池数据已保存' });
  } catch (e) {
    res.status(500).json({ error: '保存失败: ' + e.message });
  }
});

// 保存排行数据
app.post('/api/rank', checkAuth, (req, res) => {
  try {
    writeJSON(RANK_FILE, req.body.data);
    res.json({ success: true, message: '排行数据已保存' });
  } catch (e) {
    res.status(500).json({ error: '保存失败: ' + e.message });
  }
});

// 初始化种子数据
app.post('/api/seed', checkAuth, (req, res) => {
  try {
    // 如果已有数据则不覆盖
    const pool = readJSON(POOL_FILE);
    const rank = readJSON(RANK_FILE);
    if (Object.keys(pool).length > 0 && Object.keys(rank).length > 0) {
      return res.json({ success: true, message: '数据已存在，跳过初始化' });
    }
    writeJSON(POOL_FILE, req.body.pool || {});
    writeJSON(RANK_FILE, req.body.rank || {});
    res.json({ success: true, message: '种子数据已初始化' });
  } catch (e) {
    res.status(500).json({ error: '初始化失败: ' + e.message });
  }
});

// 启动
ensureDataFiles();
app.listen(PORT, () => {
  console.log('养股池服务已启动: http://localhost:' + PORT);
  console.log('前台页面: http://localhost:' + PORT + '/index.html');
  console.log('管理后台: http://localhost:' + PORT + '/admin.html');
});
