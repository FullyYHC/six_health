// 数据库配置文件
const mysql = require('mysql2/promise');

// 创建数据库连接池
const pool = mysql.createPool({
  host: '192.168.1.221',
  port: 3306,
  user: 'remote_006',
  password: 'Goodluck0#',
  database: 'sys',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
