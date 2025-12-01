# MySQL数据库配置指南

## 一、安装MySQL

### Windows系统
1. 下载MySQL安装包：https://dev.mysql.com/downloads/installer/
2. 运行安装程序，选择"Developer Default"或"Server Only"
3. 按照安装向导完成安装，设置root密码（请记住这个密码）
4. 安装完成后，确保MySQL服务已启动

### macOS系统
1. 使用Homebrew安装：`brew install mysql`
2. 启动MySQL服务：`brew services start mysql`
3. 初始化密码：`mysql_secure_installation`

### Linux系统（Ubuntu/Debian）
1. 安装MySQL：`sudo apt update && sudo apt install mysql-server`
2. 启动MySQL服务：`sudo systemctl start mysql`
3. 初始化密码：`sudo mysql_secure_installation`

## 二、配置数据库连接

1. 打开 `server/config/db.js` 文件
2. 修改以下配置项，确保与您的MySQL实际配置一致：
   ```javascript
   const pool = mysql.createPool({
     host: 'localhost',
     user: 'root', // MySQL用户名，默认是root
     password: '123456', // 替换为您设置的MySQL密码
     database: 'six_health', // 数据库名，无需修改
     // 其他配置保持不变
   });
   ```

3. 打开 `server/scripts/init_db.js` 文件
4. 同样修改配置项：
   ```javascript
   const config = {
     host: 'localhost',
     user: 'root', // MySQL用户名
     password: '123456', // 您的MySQL密码
     // 其他配置保持不变
   };
   ```

## 三、初始化数据库

1. 打开命令行终端，进入项目的server目录：
   ```bash
   cd e:\AI\VS_Code\Six_Health\server
   ```

2. 运行数据库初始化脚本：
   ```bash
   node scripts/init_db.js
   ```

3. 如果看到以下输出，说明初始化成功：
   ```
   已连接到MySQL服务器
   数据库 six_health 创建成功
   大师资料表 master_profiles 创建成功
   作品展示表 master_works 创建成功
   数据库初始化完成！
   ```

4. 如果遇到错误，请检查：
   - MySQL服务是否已启动
   - 用户名和密码是否正确
   - 您的MySQL是否允许root用户从本地连接

## 四、测试大师资料保存功能

1. 确保后端服务正在运行（端口3000）
2. 打开微信开发者工具，运行小程序
3. 进入"大师资料"页面
4. 点击"编辑资料"按钮
5. 填写大师资料，包括：
   - 大师形象照片
   - 专业职称
   - 从业年限
   - 个人简介（至少20字）
   - 擅长领域
   - 作品照片（3-5张）
   - 其他可选信息
6. 点击"保存资料"按钮
7. 如果看到"保存成功"提示，说明资料已成功保存到MySQL数据库
8. 退出编辑模式，刷新页面，检查资料是否正确显示

## 五、查看数据库中的数据

### 使用MySQL命令行
1. 连接到MySQL：
   ```bash
   mysql -u root -p
   ```
   输入密码后进入MySQL命令行

2. 切换到six_health数据库：
   ```sql
   USE six_health;
   ```

3. 查看大师资料：
   ```sql
   SELECT * FROM master_profiles;
   ```

4. 查看作品资料：
   ```sql
   SELECT * FROM master_works;
   ```

### 使用可视化工具
推荐使用以下工具查看和管理MySQL数据库：
- Navicat for MySQL：https://www.navicat.com/
- MySQL Workbench：https://www.mysql.com/products/workbench/
- phpMyAdmin：https://www.phpmyadmin.net/

## 六、常见问题及解决方案

### 1. 连接数据库失败
**错误信息**：`Error: Access denied for user 'root'@'localhost' (using password: YES)`

**解决方案**：
- 检查用户名和密码是否正确
- 确保MySQL服务已启动
- 尝试重置root密码

### 2. 数据库已存在
**错误信息**：`Error: ER_DB_CREATE_EXISTS: Can't create database 'six_health'; database exists`

**解决方案**：
- 这是正常提示，说明数据库已存在，无需担心
- 脚本会自动跳过已存在的数据库，继续创建表结构

### 3. 表已存在
**错误信息**：`Error: ER_TABLE_EXISTS_ERROR: Table 'master_profiles' already exists`

**解决方案**：
- 这是正常提示，说明表已存在，无需担心
- 脚本会自动跳过已存在的表

### 4. 前端保存失败
**错误信息**：`网络错误，请重试`

**解决方案**：
- 检查后端服务是否正在运行
- 检查MySQL服务是否已启动
- 查看后端控制台日志，了解具体错误原因

### 5. 数据不显示
**解决方案**：
- 检查数据库中是否有数据
- 检查后端API返回的数据格式是否正确
- 检查前端代码是否正确处理了后端返回的数据

## 七、数据结构说明

### master_profiles表（大师资料表）
| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | INT | 主键ID |
| user_id | INT | 用户ID |
| master_name | VARCHAR(50) | 大师姓名 |
| master_photo | VARCHAR(255) | 大师形象照片URL |
| master_title | VARCHAR(100) | 专业职称 |
| master_intro | TEXT | 个人简介 |
| work_experience | VARCHAR(100) | 从业年限 |
| specialties | TEXT | 擅长领域 |
| education | TEXT | 教育背景 |
| awards | TEXT | 专业证书（JSON格式） |
| products | TEXT | 产品列表（JSON格式） |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### master_works表（作品展示表）
| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | INT | 主键ID |
| master_id | INT | 关联的大师ID |
| work_photo | VARCHAR(255) | 作品照片URL |
| work_desc | VARCHAR(200) | 作品描述 |
| created_at | TIMESTAMP | 创建时间 |

## 八、后续维护

1. 定期备份数据库
2. 监控数据库性能
3. 根据业务需求调整表结构
4. 优化SQL查询语句

## 九、联系我们

如果您在配置过程中遇到任何问题，请随时联系我们，我们将竭诚为您提供帮助。

---

**配置完成后，您的大师资料将被真实保存到MySQL数据库中，前端页面将显示真实的数据！**
