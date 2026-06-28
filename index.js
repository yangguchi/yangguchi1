// 阿里云函数计算 FC HTTP 触发器入口
const serverless = require('@vendia/serverless-express');
const app = require('./app');

exports.handler = serverless({ app });
