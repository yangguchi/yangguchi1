// 本地开发服务器
const app = require('./app');
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('养股池服务已启动: http://localhost:' + PORT);
  console.log('前台页面: http://localhost:' + PORT + '/index.html');
  console.log('管理后台: http://localhost:' + PORT + '/admin.html');
});
