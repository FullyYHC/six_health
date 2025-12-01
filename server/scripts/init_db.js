// 数据库初始化脚本
const mysql = require('mysql2/promise');

// 创建连接池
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

async function initDatabase() {
  try {
    // 直接使用提供的sys数据库，创建所需的数据表
    
    // 创建master_profiles表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS master_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        master_name VARCHAR(100) NOT NULL,
        master_photo VARCHAR(255),
        master_title VARCHAR(100),
        master_intro TEXT,
        work_experience TEXT,
        specialties TEXT,
        education TEXT,
        awards TEXT,
        products JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    // 创建master_works表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS master_works (
        id INT AUTO_INCREMENT PRIMARY KEY,
        master_id INT NOT NULL,
        work_photo VARCHAR(255) NOT NULL,
        work_desc TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (master_id) REFERENCES master_profiles(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    console.log('数据库表初始化成功！');
  } catch (error) {
    console.error('数据库表初始化失败:', error.message);
    console.error('请检查MySQL连接信息是否正确，以及用户是否有足够的权限');
  } finally {
    // 关闭连接池
    await pool.end();
  }
}

// 执行初始化
initDatabase();
