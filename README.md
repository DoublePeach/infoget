# 设备信息采集项目

一个基于 Node.js + 原生前端的设备信息采集系统，自动采集设备信息、IP地理位置等数据，并存储到本地文件。

## 项目特性

- ✅ **前端自动采集**：页面加载后自动解析设备信息，无需用户操作
- ✅ **移动端适配**：完美适配微信内置浏览器和主流手机浏览器
- ✅ **IP地理位置**：自动获取客户端IP及对应的地理位置信息
- ✅ **本地文件存储**：数据追加写入文本文件，方便查看和管理
- ✅ **极简轻量**：无数据库依赖，开箱即用

## 技术栈

- **前端**：原生 HTML5 + JavaScript + UAParser.js（CDN）
- **后端**：Node.js + Express
- **存储**：本地文本文件（`.txt`）

## 项目结构

```
infoget/
├── public/              # 前端静态文件目录
│   └── index.html      # 前端核心页面
├── app.js              # 后端服务（Express + 接口 + 存储逻辑）
├── package.json        # 项目依赖配置
├── device_records.txt  # 设备信息记录文件（运行后自动生成）
└── README.md          # 项目说明文档
```

## 快速开始

### 1. 安装依赖

确保已安装 Node.js（建议 v14+），然后在项目根目录执行：

```bash
npm install
```

### 2. 启动服务

```bash
npm start
```

或者：

```bash
node app.js
```

### 3. 访问前端页面

服务启动后，在浏览器中访问：

- **本地访问**：http://localhost:3099/index.html
- **局域网访问**：http://你的IP地址:3099/index.html（用于手机测试）

### 4. 查看记录文件

设备信息会自动保存到项目根目录的 `device_records.txt` 文件中，可直接用记事本或 VS Code 打开查看。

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
