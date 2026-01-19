# MySQL数据库配置说明

## 版本说明

**适配版本：MySQL 5.7.32**（兼容MySQL 5.7.8+）

## 1. 数据库配置位置

配置文件位置：`config/database.js`

请修改以下配置信息：

```javascript
module.exports = {
  host: 'localhost',           // MySQL服务器地址（本地填写localhost，远程填写IP）
  port: 3306,                   // MySQL端口（默认3306）
  user: 'root',                 // MySQL用户名
  password: 'your_password',    // MySQL密码（⚠️ 请修改为实际密码）
  database: 'infoget',          // 数据库名称
  charset: 'utf8mb4',           // 字符集（MySQL 5.7支持utf8mb4）
  connectionLimit: 10,          // 连接池最大连接数
  waitForConnections: true,     // 等待可用连接
  queueLimit: 0,                // 队列限制（0表示无限制）
  enableKeepAlive: true,        // 保持连接活跃
  keepAliveInitialDelay: 0      // 保持连接初始延迟
};
```

## 2. 创建数据库和表

### 方法一：使用MySQL命令行

```bash
# 登录MySQL
mysql -u root -p

# 执行SQL文件
source database.sql
```

### 方法二：使用MySQL客户端工具

1. 打开 Navicat、phpMyAdmin、MySQL Workbench 等工具
2. 连接到MySQL服务器
3. 打开并执行 `database.sql` 文件

### 方法三：直接复制SQL语句

复制 `database.sql` 文件中的SQL语句，在MySQL客户端中执行。

## 3. 安装依赖

```bash
npm install
```

这会自动安装 `mysql2` 包。

## 4. 验证配置

启动服务后，查看控制台输出：

- ✅ **成功**：显示 "MySQL数据库连接成功"
- ❌ **失败**：显示 "MySQL数据库连接失败: [错误信息]"

如果连接失败，服务仍可正常运行，但只会使用本地文件存储，MySQL功能不可用。

## 5. 常见问题

### 问题1：连接被拒绝

**错误信息**：`ECONNREFUSED`

**解决方法**：
- 检查MySQL服务是否启动
- 检查 `host` 和 `port` 配置是否正确
- 检查防火墙设置

### 问题2：认证失败

**错误信息**：`Access denied for user`

**解决方法**：
- 检查用户名和密码是否正确
- 确认用户有访问数据库的权限

### 问题3：数据库不存在

**错误信息**：`Unknown database 'infoget'`

**解决方法**：
- 先执行 `database.sql` 创建数据库和表
- 或手动创建数据库：`CREATE DATABASE infoget;`

### 问题4：表不存在

**错误信息**：`Table 'infoget.device_records' doesn't exist`

**解决方法**：
- 执行 `database.sql` 中的建表语句
- 确保SQL文件完整执行

## 6. 数据库表结构说明

### 主表：device_records

存储所有设备信息记录，包含以下主要字段：

- **基础信息**：ID、时间戳、创建时间
- **IP和地理位置**：IP地址、国家、地区、城市、运营商
- **设备信息**：品牌、型号、类型
- **操作系统**：名称、版本
- **浏览器**：名称、版本、引擎
- **硬件信息**：CPU架构、核心数、内存
- **屏幕信息**：分辨率、像素比、颜色深度
- **网络信息**：连接类型、在线状态
- **设备指纹**：Canvas指纹、WebGL信息
- **完整数据**：TEXT格式存储JSON字符串（MySQL 5.7兼容）

**注意**：为了兼容MySQL 5.7，JSON数据以TEXT类型存储JSON字符串，代码会自动进行序列化和反序列化。

### 索引说明

为了提高查询性能，表包含以下索引：

- `idx_ip`：IP地址索引
- `idx_created_at`：创建时间索引
- `idx_device_brand`：设备品牌索引
- `idx_os_name`：操作系统索引
- `idx_browser_name`：浏览器索引
- `idx_is_wechat`：微信标识索引
- `idx_is_mobile`：移动端标识索引
- `idx_canvas_hash`：Canvas指纹索引

## 7. 数据存储说明

- **双重存储**：数据同时写入本地文件（`device_records.txt`）和MySQL数据库
- **MySQL优先**：如果MySQL连接失败，仅使用本地文件存储
- **数据一致性**：两种存储方式数据一致，可互相备份

## 8. 管理后台访问

配置完成后，访问管理后台：

```
http://localhost:3099/infogetadmin
```

功能包括：
- 📊 统计信息展示
- 🔍 多条件搜索
- 📄 分页列表查询
- 📋 详细信息查看
- 💡 数据含义解释

## 9. 安全建议

1. **密码安全**：不要将 `config/database.js` 提交到代码仓库
2. **权限控制**：建议创建专用数据库用户，只授予必要权限
3. **备份策略**：定期备份数据库
4. **访问控制**：生产环境建议添加管理后台访问权限验证

## 10. 性能优化建议

1. **连接池**：已配置连接池，默认最大10个连接
2. **索引**：表已创建必要索引，查询性能优化
3. **定期清理**：建议定期清理旧数据，避免表过大
4. **分区表**：如果数据量很大，可考虑按时间分区

---

**配置完成后，重启服务即可生效！**
