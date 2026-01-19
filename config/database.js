/**
 * MySQL数据库配置文件
 * 请根据实际情况修改以下配置信息
 * 
 * 适配版本：MySQL 5.7.32
 */

module.exports = {
  host: 'localhost',           // MySQL服务器地址（本地填写localhost，远程填写IP）
  port: 3306,                   // MySQL端口（默认3306）
  user: 'root',                 // MySQL用户名
  password: 'xxx',    // MySQL密码（⚠️ 请修改为实际密码）
  database: 'infoget',          // 数据库名称
  charset: 'utf8mb4',           // 字符集（MySQL 5.7支持utf8mb4）
  connectionLimit: 10,          // 连接池最大连接数
  waitForConnections: true,     // 等待可用连接
  queueLimit: 0,                // 队列限制（0表示无限制）
  enableKeepAlive: true,        // 保持连接活跃
  keepAliveInitialDelay: 0      // 保持连接初始延迟
};
