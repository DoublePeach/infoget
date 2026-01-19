# 微信部署检查清单

## 部署前检查

- [ ] Node.js 已安装（建议 v14+）
- [ ] 服务器防火墙已开放端口（80/443 或自定义端口）
- [ ] 域名DNS解析已配置（如使用域名）
- [ ] 服务器有足够的磁盘空间

## 部署步骤

### 1. 代码部署
- [ ] 上传项目文件到服务器
- [ ] 执行 `npm install` 安装依赖
- [ ] 测试运行 `npm start` 确认服务正常启动

### 2. Nginx配置（如使用）
- [ ] Nginx配置文件已创建
- [ ] 已配置 `X-Real-IP` 和 `X-Forwarded-For` 请求头
- [ ] 已重启Nginx：`sudo nginx -s reload`
- [ ] 测试访问：`http://your-domain.com/index.html`

### 3. 服务启动
- [ ] 使用PM2或其他进程管理器启动服务（生产环境）
- [ ] 设置开机自启
- [ ] 检查服务状态：`pm2 status` 或 `ps aux | grep node`

## 微信测试

### 测试步骤
1. [ ] 在微信中发送链接：`http://your-domain.com/index.html`
2. [ ] 点击链接，在微信内置浏览器中打开
3. [ ] 观察页面提示：
   - 应该显示"正在获取设备信息..."
   - 然后显示"正在上传信息..."
   - 最后显示"设备信息已成功记录"
4. [ ] 检查服务器日志，确认收到请求
5. [ ] 打开 `device_records.txt`，确认有新记录

### 验证记录内容
- [ ] IP地址正确（不是服务器IP）
- [ ] 地理位置信息不为空
- [ ] 设备信息中包含 `isWeChatBrowser: true`
- [ ] User Agent中包含 `MicroMessenger`
- [ ] 时间戳格式正确

## 故障排查

### 如果页面无法访问
- [ ] 检查服务器是否运行：`curl http://localhost:3099`
- [ ] 检查防火墙规则
- [ ] 检查Nginx配置和日志
- [ ] 检查域名DNS解析

### 如果IP地址不正确
- [ ] 检查Nginx配置中的 `X-Real-IP` 和 `X-Forwarded-For`
- [ ] 确认 `app.js` 中已设置 `app.set('trust proxy', true)`
- [ ] 查看后端日志中的请求头信息

### 如果UAParser.js加载失败
- [ ] 检查服务器网络连接
- [ ] 测试访问CDN：`curl https://cdn.jsdelivr.net`
- [ ] 查看浏览器控制台错误信息
- [ ] 代码会自动尝试备用CDN

### 如果记录写入失败
- [ ] 检查文件权限：`ls -l device_records.txt`
- [ ] 检查磁盘空间：`df -h`
- [ ] 查看后端错误日志
- [ ] 确认文件路径正确

## 性能优化建议

- [ ] 配置日志轮转（避免 `device_records.txt` 过大）
- [ ] 考虑添加访问频率限制
- [ ] 定期备份 `device_records.txt` 文件
- [ ] 监控服务器资源使用情况

## 安全建议

- [ ] 考虑升级到HTTPS（获取SSL证书）
- [ ] 限制CORS域名（生产环境）
- [ ] 设置文件访问权限
- [ ] 定期检查异常访问记录
