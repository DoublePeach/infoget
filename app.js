/**
 * 设备信息采集后端服务
 * 功能：接收前端提交的设备信息，获取IP地理位置，存储到本地文件
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const http = require('http');

const app = express();

// ==================== 配置项 ====================
const PORT = 3099; // 服务端口，可根据需要修改
const RECORD_FILE = path.join(__dirname, 'device_records.txt'); // 存储文件路径

// ==================== 中间件配置 ====================
// 配置 CORS，允许所有域名访问（开发测试用，生产环境建议限制域名）
app.use(cors());

// 解析 JSON 请求体
app.use(express.json());

// 静态文件服务（前端页面）
app.use(express.static('public'));

// ==================== 工具函数 ====================

/**
 * 获取客户端真实 IP 地址
 * 兼容直接访问和反向代理场景（Nginx、Apache等）
 * @param {Object} req - Express 请求对象
 * @returns {String} 客户端真实 IP
 */
function getClientIP(req) {
  // 优先检查 X-Forwarded-For 头（反向代理场景）
  const forwardedFor = req.headers['x-forwarded-for'];
  if (forwardedFor) {
    // X-Forwarded-For 可能包含多个IP，取第一个（客户端真实IP）
    const ips = forwardedFor.split(',');
    return ips[0].trim();
  }

  // 检查 X-Real-IP 头（Nginx 常用）
  if (req.headers['x-real-ip']) {
    return req.headers['x-real-ip'];
  }

  // 直接连接的 IP 地址
  return req.connection.remoteAddress || req.socket.remoteAddress || 
         (req.connection.socket ? req.connection.socket.remoteAddress : null) || 
         '127.0.0.1';
}

/**
 * 调用 IP 地理位置 API 获取位置信息
 * 使用 ip-api.com 免费API（无需密钥，国内可访问）
 * @param {String} ip - IP 地址
 * @returns {Promise<Object>} 地理位置信息对象
 */
async function getIPLocation(ip) {
  try {
    // 本地IP或内网IP不查询
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || 
        ip.startsWith('10.') || ip.startsWith('172.')) {
      return {
        country: '本地网络',
        region: '内网',
        city: '内网',
        isp: '内网'
      };
    }

    // 调用 ip-api.com API（返回中文结果）
    const url = `http://ip-api.com/json/${ip}?lang=zh-CN&fields=status,message,country,regionName,city,isp`;
    
    return new Promise((resolve, reject) => {
      http.get(url, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            
            if (result.status === 'success') {
              resolve({
                country: result.country || '未知',
                region: result.regionName || '未知',
                city: result.city || '未知',
                isp: result.isp || '未知'
              });
            } else {
              // API 返回失败，返回默认值
              resolve({
                country: '未知',
                region: '未知',
                city: '未知',
                isp: '未知'
              });
            }
          } catch (error) {
            console.error('IP地理位置API响应解析失败:', error);
            resolve({
              country: '未知',
              region: '未知',
              city: '未知',
              isp: '未知'
            });
          }
        });
      }).on('error', (error) => {
        console.error('IP地理位置API请求失败:', error.message);
        // 网络错误时返回默认值，不中断流程
        resolve({
          country: '未知',
          region: '未知',
          city: '未知',
          isp: '未知'
        });
      });
    });
  } catch (error) {
    console.error('获取IP地理位置异常:', error);
    return {
      country: '未知',
      region: '未知',
      city: '未知',
      isp: '未知'
    };
  }
}

/**
 * 生成格式化时间字符串
 * @returns {Object} 包含格式化时间和Unix时间戳的对象
 */
function getFormattedTime() {
  const now = new Date();
  
  // Unix 时间戳（秒）
  const timestamp = Math.floor(now.getTime() / 1000);
  
  // 格式化时间：YYYY-MM-DD HH:mm:ss
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  
  return {
    formattedTime,
    timestamp
  };
}

/**
 * 将设备信息追加写入本地文件
 * @param {Object} deviceInfo - 前端提交的设备信息
 * @param {String} clientIP - 客户端IP
 * @param {Object} location - IP地理位置信息
 * @param {Object} timeInfo - 时间信息
 * @param {String} userAgent - 原始User Agent
 * @returns {Promise<Boolean>} 写入是否成功
 */
async function saveToFile(deviceInfo, clientIP, location, timeInfo, userAgent) {
  try {
    // 构建记录内容（使用分隔符清晰分隔）
    const record = [
      `[时间] ${timeInfo.formattedTime}`,
      `[时间戳] ${timeInfo.timestamp}`,
      `[IP地址] ${clientIP}`,
      `[地理位置] ${location.country} / ${location.region} / ${location.city} / ${location.isp}`,
      `[设备信息] ${JSON.stringify(deviceInfo, null, 2)}`,
      `[User Agent] ${userAgent}`,
      '='.repeat(80) // 分隔线
    ].join('\n') + '\n\n';
    
    // 追加写入文件（a+ 模式：追加+不存在则创建）
    await fs.appendFile(RECORD_FILE, record, 'utf8');
    
    console.log(`设备信息已成功写入: ${timeInfo.formattedTime} - IP: ${clientIP}`);
    return true;
  } catch (error) {
    console.error('文件写入失败:', error);
    throw error;
  }
}

// ==================== 核心接口 ====================

/**
 * POST /api/saveDeviceInfo
 * 接收前端提交的设备信息，获取IP地理位置，存储到本地文件
 */
app.post('/api/saveDeviceInfo', async (req, res) => {
  try {
    // 1. 获取请求数据
    const deviceInfo = req.body;
    const userAgent = req.headers['user-agent'] || '未知';
    
    // 2. 简单格式校验
    if (!deviceInfo || Object.keys(deviceInfo).length === 0) {
      return res.status(400).json({
        code: 400,
        msg: '设备信息不能为空',
        data: null
      });
    }
    
    // 3. 获取客户端真实 IP
    const clientIP = getClientIP(req);
    console.log(`收到设备信息请求，客户端IP: ${clientIP}`);
    
    // 4. 获取 IP 地理位置（异步查询，不阻塞主流程）
    const location = await getIPLocation(clientIP);
    
    // 5. 生成时间信息
    const timeInfo = getFormattedTime();
    
    // 6. 写入本地文件
    await saveToFile(deviceInfo, clientIP, location, timeInfo, userAgent);
    
    // 7. 返回成功响应
    res.json({
      code: 200,
      msg: '设备信息已成功写入本地文件',
      data: null
    });
    
  } catch (error) {
    // 捕获所有异常，返回错误响应
    console.error('接口处理异常:', error);
    res.status(500).json({
      code: 500,
      msg: '设备信息写入失败: ' + error.message,
      data: null
    });
  }
});

// ==================== 启动服务 ====================

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(`设备信息采集服务已启动`);
  console.log(`服务地址: http://localhost:${PORT}`);
  console.log(`前端页面: http://localhost:${PORT}/index.html`);
  console.log(`存储文件: ${RECORD_FILE}`);
  console.log('='.repeat(60));
});

// 优雅退出处理
process.on('SIGINT', () => {
  console.log('\n服务正在关闭...');
  process.exit(0);
});
