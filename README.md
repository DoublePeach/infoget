# 设备信息采集项目

一个基于 Node.js + 原生前端的设备信息采集系统，自动采集设备信息、IP地理位置等数据，并存储到本地文件。

## 项目特性

- ✅ **前端自动采集**：页面加载后自动解析设备信息，无需用户操作
- ✅ **移动端适配**：完美适配微信内置浏览器和主流手机浏览器
- ✅ **微信环境优化**：专门优化微信内置浏览器兼容性，支持通过微信聊天链接访问
- ✅ **IP地理位置**：自动获取客户端IP及对应的地理位置信息
- ✅ **双重存储**：数据同时写入本地文件和MySQL数据库
- ✅ **管理后台**：可视化查询界面，支持分页、搜索、详情查看
- ✅ **数据解释**：详细的数据含义说明，特别是设备品牌型号解析
- ✅ **HTTP域名部署**：支持部署到HTTP域名，适配反向代理环境

## 技术栈

- **前端**：原生 HTML5 + JavaScript + UAParser.js（CDN）
- **后端**：Node.js + Express
- **存储**：本地文本文件（`.txt`）+ MySQL数据库（可选）

## 项目结构

```
infoget/
├── public/                  # 前端静态文件目录
│   ├── index.html          # 前端核心页面（404伪装页面）
│   └── infogetadmin.html   # 管理后台页面
├── config/                  # 配置文件目录
│   └── database.js         # MySQL数据库配置（需修改）
├── app.js                  # 后端服务（Express + 接口 + 存储逻辑）
├── package.json            # 项目依赖配置
├── database.sql            # MySQL建表SQL文件
├── device_records.txt      # 设备信息记录文件（运行后自动生成）
├── MYSQL_SETUP.md         # MySQL配置说明文档
└── README.md              # 项目说明文档
```

## 快速开始

### 1. 安装依赖

确保已安装 Node.js（建议 v14+），然后在项目根目录执行：

```bash
npm install
```

### 2. 配置MySQL数据库（可选）

如果需要使用MySQL存储，请：

1. 修改 `config/database.js` 中的数据库配置
2. 执行 `database.sql` 创建数据库和表
3. 详细配置说明请查看 `MYSQL_SETUP.md`

**注意**：如果不配置MySQL，数据仍会保存到本地文件 `device_records.txt`

### 3. 启动服务

```bash
npm start
```

或者：

```bash
node app.js
```

### 4. 访问页面

服务启动后，在浏览器中访问：

- **前端页面**：http://localhost:3099/index.html
- **管理后台**：http://localhost:3099/infogetadmin
- **局域网访问**：http://你的IP地址:3099/index.html（用于手机测试）

### 5. 查看记录

- **本地文件**：设备信息会自动保存到项目根目录的 `device_records.txt` 文件中
- **数据库**：如果配置了MySQL，可通过管理后台查看（推荐）

## 部署说明

### 本地开发环境

1. 克隆或下载项目到本地
2. 执行 `npm install` 安装依赖
3. 执行 `npm start` 启动服务
4. 访问 http://localhost:3099/index.html 测试

### 生产环境部署

#### 方式一：直接运行

```bash
# 安装依赖
npm install

# 启动服务（默认端口 3099）
npm start
```

#### 方式二：使用 PM2（推荐）

```bash
# 全局安装 PM2
npm install -g pm2

# 启动服务
pm2 start app.js --name infoget

# 查看服务状态
pm2 status

# 查看日志
pm2 logs infoget

# 停止服务
pm2 stop infoget
```

#### 方式三：使用 Nginx 反向代理

如果需要使用域名访问，可以配置 Nginx：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3099;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### 移动端测试

1. **手机浏览器测试**：
   - 确保手机和电脑在同一局域网
   - 在手机浏览器访问：`http://电脑IP:3099/index.html`
   - 例如：`http://192.168.1.100:3099/index.html`

2. **微信内置浏览器测试**：
   - 将链接发送到微信，点击打开
   - 或使用微信扫一扫功能扫描二维码（需要先搭建二维码生成页面）

3. **获取本机IP地址**：
   ```bash
   # Windows
   ipconfig
   
   # macOS/Linux
   ifconfig
   # 或
   ip addr
   ```

## 微信部署指南（HTTP域名）

### 部署到HTTP域名

项目已优化，支持部署到HTTP域名并通过微信聊天链接访问。以下是详细部署步骤：

#### 1. 服务器部署

**方式一：直接运行（适合测试）**
```bash
# 在服务器上安装依赖
npm install

# 启动服务（默认端口3099）
npm start
```

**方式二：使用PM2（推荐生产环境）**
```bash
# 安装PM2
npm install -g pm2

# 启动服务
pm2 start app.js --name infoget

# 设置开机自启
pm2 startup
pm2 save
```

#### 2. Nginx反向代理配置（推荐）

如果使用Nginx作为反向代理，配置如下：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名
    
    # 日志配置（可选）
    access_log /var/log/nginx/infoget_access.log;
    error_log /var/log/nginx/infoget_error.log;
    
    location / {
        proxy_pass http://localhost:3099;  # 后端Node.js服务地址
        proxy_http_version 1.1;
        
        # 重要：传递真实IP地址
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket支持（如果需要）
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        
        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

**配置说明**：
- `X-Real-IP` 和 `X-Forwarded-For` 用于传递客户端真实IP
- 后端代码已设置 `trust proxy`，会自动识别这些请求头
- 配置完成后，重启Nginx：`sudo nginx -s reload`

#### 3. 微信访问测试

1. **获取访问链接**：
   - 如果使用域名：`http://your-domain.com/index.html`
   - 如果使用IP：`http://your-server-ip:3099/index.html`

2. **微信测试步骤**：
   - 将链接复制到微信聊天窗口
   - 点击链接，会在微信内置浏览器中打开
   - 页面会自动采集设备信息并提交
   - 检查服务器上的 `device_records.txt` 文件，确认记录成功

3. **验证记录内容**：
   - 打开 `device_records.txt` 文件
   - 查看最新记录，应该包含：
     - 正确的客户端IP（不是服务器IP）
     - 地理位置信息
     - 设备信息（包含 `isWeChatBrowser: true` 标识）
     - User Agent中包含 `MicroMessenger`

#### 4. 微信环境特殊说明

**已优化的功能**：
- ✅ UAParser.js 多CDN备用加载（jsDelivr + cdnjs）
- ✅ 自动检测微信内置浏览器环境
- ✅ 兼容微信的User Agent格式
- ✅ 优化IP获取逻辑（支持反向代理）
- ✅ 增强错误处理和提示

**注意事项**：
- 微信内置浏览器基于WebKit内核，支持现代JavaScript API
- HTTP链接在微信中可以正常访问（无需HTTPS）
- 如果CDN资源加载失败，会自动尝试备用CDN
- 建议使用域名访问，避免IP地址被微信拦截

#### 5. 常见问题排查

**问题1：微信中打开链接无法访问**
- 检查服务器防火墙是否开放80端口（或配置的端口）
- 检查域名DNS解析是否正确
- 确认Nginx配置正确且已重启

**问题2：记录的IP是服务器IP而不是客户端IP**
- 检查Nginx配置中是否包含 `X-Real-IP` 和 `X-Forwarded-For` 头
- 确认后端 `app.js` 中已设置 `app.set('trust proxy', true)`
- 查看后端日志，检查实际收到的请求头

**问题3：UAParser.js加载失败**
- 检查服务器网络是否能访问CDN（jsdelivr.net、cloudflare.com）
- 查看浏览器控制台错误信息
- 代码已包含自动重试机制，会尝试备用CDN

**问题4：设备信息记录不完整**
- 检查后端日志，查看是否有错误信息
- 确认文件写入权限正常
- 检查磁盘空间是否充足

#### 6. 安全建议

虽然项目支持HTTP部署，但建议：

1. **生产环境**：
   - 考虑升级到HTTPS（需要SSL证书）
   - 限制CORS域名（修改 `app.js` 中的CORS配置）
   - 添加访问频率限制（防止恶意刷接口）

2. **文件权限**：
   ```bash
   # 设置文件权限，仅允许服务用户访问
   chmod 600 device_records.txt
   ```

3. **日志监控**：
   - 定期检查 `device_records.txt` 文件大小
   - 监控服务器资源使用情况
   - 设置日志轮转（避免文件过大）

## 数据格式说明

`device_records.txt` 文件格式示例：

```
[时间] 2024-01-18 18:30:45
[时间戳] 1705572645
[IP地址] 123.456.789.012
[地理位置] 中国 / 广东省 / 深圳市 / 中国电信
[设备信息] {
  "deviceBrand": "Apple",
  "deviceModel": "iPhone",
  "deviceType": "mobile",
  "osName": "iOS",
  "osVersion": "17.0",
  "browserName": "Safari",
  "browserVersion": "17.0",
  ...
}
[User Agent] Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ...
================================================================================

```

每条记录包含：
- 格式化本地时间
- Unix 时间戳
- 客户端真实 IP
- IP 地理位置（国家/地区/城市/运营商）
- 完整的设备信息（JSON格式）
- 原始 User Agent 字符串
- 分隔线（便于区分不同记录）

## 常见问题排查

### 1. 端口被占用

**错误提示**：`Error: listen EADDRINUSE: address already in use :::3099`

**解决方法**：
- 修改 `app.js` 中的 `PORT` 常量，改为其他端口（如 3000、8080）
- 或关闭占用 3099 端口的程序

### 2. 文件写入权限问题

**错误提示**：`EACCES: permission denied`

**解决方法**：
- 确保项目目录有写入权限
- Windows：右键项目文件夹 → 属性 → 安全 → 编辑权限
- Linux/macOS：`chmod 755 项目目录`

### 3. IP 地理位置查询失败

**现象**：地理位置显示为"未知"

**可能原因**：
- 网络连接问题（无法访问 ip-api.com）
- IP 地址为内网地址（192.168.x.x、10.x.x.x 等）
- API 服务暂时不可用

**解决方法**：
- 检查网络连接
- 内网 IP 会显示"本地网络"，这是正常现象
- 如果 API 不可用，可以修改 `app.js` 中的 `getIPLocation` 函数，更换其他 IP 地理位置 API

### 4. UAParser.js 加载失败

**现象**：页面提示"UAParser.js 加载失败"

**解决方法**：
- 检查网络连接（需要访问 jsDelivr CDN）
- 如果 CDN 不可用，可以下载 UAParser.js 到本地，修改 `index.html` 中的引用路径

### 5. CORS 跨域问题

**现象**：前端无法访问后端接口

**解决方法**：
- 确保后端服务已启动
- 检查 `app.js` 中的 CORS 配置是否正确
- 如果使用域名访问，确保域名配置正确

### 6. 移动端页面显示异常

**解决方法**：
- 检查 `viewport` 元标签是否正确
- 清除浏览器缓存后重试
- 确保使用 HTTPS 或 HTTP（某些功能需要 HTTPS）

## 配置说明

### 修改服务端口

编辑 `app.js`，修改 `PORT` 常量：

```javascript
const PORT = 3099; // 改为你想要的端口
```

### 修改存储文件路径

编辑 `app.js`，修改 `RECORD_FILE` 常量：

```javascript
const RECORD_FILE = path.join(__dirname, 'device_records.txt');
```

### 更换 IP 地理位置 API

编辑 `app.js` 中的 `getIPLocation` 函数，替换 API 地址。

**推荐的其他免费 API**：
- ip-api.com（当前使用）
- ipapi.co
- ip-api.io

## 安全建议

1. **生产环境**：建议限制 CORS 域名，只允许特定域名访问
2. **文件权限**：确保 `device_records.txt` 文件权限设置合理，避免敏感信息泄露
3. **HTTPS**：生产环境建议使用 HTTPS，保护数据传输安全
4. **IP 限制**：可根据需要添加 IP 白名单或访问频率限制

## 许可证

MIT License

## 更新日志

### v1.0.0 (2024-01-18)
- 初始版本发布
- 实现设备信息自动采集
- 实现 IP 地理位置查询
- 实现本地文件存储
