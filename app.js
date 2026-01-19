/**
 * 设备信息采集后端服务
 * 功能：接收前端提交的设备信息，获取IP地理位置，存储到本地文件
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const http = require('http');
const mysql = require('mysql2/promise');

const app = express();

// ==================== MySQL数据库配置 ====================
const dbConfig = require('./config/database');
let dbPool = null;

// 初始化MySQL连接池
async function initDatabase() {
  try {
    dbPool = mysql.createPool(dbConfig);
    
    // 测试连接
    const connection = await dbPool.getConnection();
    console.log('MySQL数据库连接成功');
    connection.release();
    
    return true;
  } catch (error) {
    console.error('MySQL数据库连接失败:', error.message);
    console.warn('警告：将仅使用本地文件存储，MySQL功能不可用');
    return false;
  }
}

// ==================== 配置项 ====================
const PORT = 3099; // 服务端口，可根据需要修改
const RECORD_FILE = path.join(__dirname, 'device_records.txt'); // 存储文件路径

// ==================== 中间件配置 ====================
// 信任代理（重要：部署到HTTP域名时，如果使用Nginx等反向代理，需要设置此选项以正确获取真实IP）
app.set('trust proxy', true);

// 配置 CORS，允许所有域名访问（包括微信内置浏览器）
app.use(cors({
  origin: '*', // 允许所有来源（微信内置浏览器、普通浏览器等）
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: false
}));

// 解析 JSON 请求体
app.use(express.json({ limit: '10mb' })); // 增加请求体大小限制

// 静态文件服务（前端页面）
app.use(express.static('public'));

// 管理后台路由
app.get('/infogetadmin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'infogetadmin.html'));
});

// ==================== 工具函数 ====================

/**
 * 获取客户端真实 IP 地址
 * 兼容直接访问和反向代理场景（Nginx、Apache等）
 * 优化：处理IPv6格式、微信环境等
 * @param {Object} req - Express 请求对象
 * @returns {String} 客户端真实 IP
 */
function getClientIP(req) {
  let ip = null;
  
  // 优先检查 X-Forwarded-For 头（反向代理场景，如Nginx、CDN等）
  const forwardedFor = req.headers['x-forwarded-for'];
  if (forwardedFor) {
    // X-Forwarded-For 可能包含多个IP（格式：client, proxy1, proxy2），取第一个（客户端真实IP）
    const ips = forwardedFor.split(',');
    ip = ips[0].trim();
  }
  
  // 如果 X-Forwarded-For 不存在，检查 X-Real-IP 头（Nginx 常用）
  if (!ip && req.headers['x-real-ip']) {
    ip = req.headers['x-real-ip'];
  }
  
  // 如果设置了 trust proxy，使用 Express 的 req.ip（已处理代理）
  if (!ip && req.ip) {
    ip = req.ip;
  }
  
  // 直接连接的 IP 地址（兼容多种获取方式）
  if (!ip) {
    ip = req.connection?.remoteAddress || 
         req.socket?.remoteAddress || 
         (req.connection?.socket ? req.connection.socket.remoteAddress : null) ||
         req.headers['x-forwarded-for']?.split(',')[0]?.trim();
  }
  
  // 处理IPv6格式（如 ::ffff:192.168.1.1）
  if (ip && ip.startsWith('::ffff:')) {
    ip = ip.replace('::ffff:', '');
  }
  
  // 处理IPv6本地地址
  if (ip === '::1') {
    ip = '127.0.0.1';
  }
  
  // 如果仍然无法获取，返回默认值
  return ip || '127.0.0.1';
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
 * 将设备信息保存到MySQL数据库
 * @param {Object} fullRecord - 完整记录对象（包含所有信息）
 * @returns {Promise<Boolean>} 保存是否成功
 */
async function saveToDatabase(fullRecord) {
  if (!dbPool) {
    return false;
  }
  
  try {
    const deviceInfo = fullRecord.deviceInfo || {};
    const device = deviceInfo.device || {};
    const os = deviceInfo.os || {};
    const browser = deviceInfo.browser || {};
    const cpu = deviceInfo.cpu || {};
    const screen = deviceInfo.screen || {};
    const viewport = deviceInfo.viewport || {};
    const timezone = deviceInfo.timezone || {};
    const language = deviceInfo.language || {};
    const connection = deviceInfo.connection || {};
    const fingerprint = deviceInfo.fingerprint || {};
    const webgl = fingerprint.webgl || {};
    
    const sql = `
      INSERT INTO device_records (
        created_at, timestamp, ip_address, country, region, city, isp,
        protocol, is_wechat, is_mobile,
        device_brand, device_model, device_type,
        os_name, os_version,
        browser_name, browser_version, browser_major, engine_name, engine_version,
        cpu_architecture, cpu_cores, device_memory,
        screen_width, screen_height, screen_avail_width, screen_avail_height,
        device_pixel_ratio, color_depth, pixel_depth,
        viewport_width, viewport_height,
        timezone, timezone_offset, language, languages,
        connection_type, connection_effective_type, is_online,
        canvas_fingerprint_hash, webgl_vendor, webgl_renderer,
        full_data, user_agent, request_headers
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      fullRecord.formattedTime,
      fullRecord.timestamp,
      fullRecord.ip,
      fullRecord.location.country,
      fullRecord.location.region,
      fullRecord.location.city,
      fullRecord.location.isp,
      fullRecord.environment.protocol,
      fullRecord.environment.isWeChat ? 1 : 0,
      fullRecord.environment.isMobile ? 1 : 0,
      device.brand,
      device.model,
      device.type,
      os.name,
      os.version,
      browser.name,
      browser.version,
      browser.major,
      browser.engine?.name,
      browser.engine?.version,
      cpu.architecture,
      cpu.cores,
      cpu.deviceMemory,
      screen.width,
      screen.height,
      screen.availWidth,
      screen.availHeight,
      screen.pixelRatio,
      screen.colorDepth,
      screen.pixelDepth,
      viewport.viewportWidth,
      viewport.viewportHeight,
      timezone.timezone,
      timezone.timezoneOffset,
      language.language,
      JSON.stringify(language.languages || []),
      connection.type,
      connection.effectiveType,
      connection.onLine !== false ? 1 : 0,
      fingerprint.canvas?.fingerprintHash,
      webgl.unmaskedVendor || webgl.vendor,
      webgl.unmaskedRenderer || webgl.renderer,
      JSON.stringify(deviceInfo), // 将对象转为JSON字符串存储到TEXT字段
      fullRecord.requestHeaders.userAgent,
      JSON.stringify(fullRecord.requestHeaders) // 将对象转为JSON字符串存储到TEXT字段
    ];
    
    await dbPool.execute(sql, values);
    console.log(`设备信息已保存到MySQL: ${fullRecord.formattedTime} - IP: ${fullRecord.ip}`);
    return true;
  } catch (error) {
    console.error('MySQL保存失败:', error.message);
    return false;
  }
}

/**
 * 将设备信息追加写入本地文件（扩展版）
 * @param {Object} fullRecord - 完整记录对象（包含所有信息）
 * @param {String} userAgent - 原始User Agent（备用）
 * @returns {Promise<Boolean>} 写入是否成功
 */
async function saveToFile(fullRecord, userAgent) {
  try {
    // 构建记录内容（使用分隔符清晰分隔，格式易读）
    const record = [
      '='.repeat(80),
      `[记录时间] ${fullRecord.formattedTime}`,
      `[Unix时间戳] ${fullRecord.timestamp}`,
      '',
      '--- IP和地理位置信息 ---',
      `[IP地址] ${fullRecord.ip}`,
      `[地理位置] ${fullRecord.location.country} / ${fullRecord.location.region} / ${fullRecord.location.city} / ${fullRecord.location.isp}`,
      '',
      '--- 环境信息 ---',
      `[协议] ${fullRecord.environment.protocol}`,
      `[请求方法] ${fullRecord.environment.method}`,
      `[HTTP版本] ${fullRecord.environment.httpVersion}`,
      `[是否微信] ${fullRecord.environment.isWeChat ? '是' : '否'}`,
      `[是否移动端] ${fullRecord.environment.isMobile ? '是' : '否'}`,
      '',
      '--- HTTP请求头信息 ---',
      `[User-Agent] ${fullRecord.requestHeaders.userAgent}`,
      `[Referer] ${fullRecord.requestHeaders.referer}`,
      `[Origin] ${fullRecord.requestHeaders.origin}`,
      `[Host] ${fullRecord.requestHeaders.host}`,
      `[Accept-Language] ${fullRecord.requestHeaders.acceptLanguage}`,
      `[Accept-Encoding] ${fullRecord.requestHeaders.acceptEncoding}`,
      `[Accept] ${fullRecord.requestHeaders.accept}`,
      `[Connection] ${fullRecord.requestHeaders.connection}`,
      `[DNT] ${fullRecord.requestHeaders.dnt || '未设置'}`,
      '',
      '--- 完整设备信息（JSON格式） ---',
      JSON.stringify(fullRecord.deviceInfo, null, 2),
      '',
      '='.repeat(80),
      '' // 空行分隔
    ].join('\n');
    
    // 追加写入文件（a+ 模式：追加+不存在则创建）
    await fs.appendFile(RECORD_FILE, record, 'utf8');
    
    console.log(`设备信息已成功写入: ${fullRecord.formattedTime} - IP: ${fullRecord.ip}`);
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
/**
 * 获取HTTP请求头信息（扩展）
 * @param {Object} req - Express 请求对象
 * @returns {Object} HTTP请求头信息对象
 */
function getRequestHeaders(req) {
  return {
    // 基础请求头
    userAgent: req.headers['user-agent'] || '未知',
    referer: req.headers['referer'] || req.headers['referrer'] || '未知',
    origin: req.headers['origin'] || '未知',
    host: req.headers['host'] || '未知',
    
    // 语言和编码
    acceptLanguage: req.headers['accept-language'] || '未知',
    acceptEncoding: req.headers['accept-encoding'] || '未知',
    accept: req.headers['accept'] || '未知',
    acceptCharset: req.headers['accept-charset'] || '未知',
    
    // 连接信息
    connection: req.headers['connection'] || '未知',
    keepAlive: req.headers['keep-alive'] || null,
    
    // 缓存控制
    cacheControl: req.headers['cache-control'] || null,
    ifModifiedSince: req.headers['if-modified-since'] || null,
    ifNoneMatch: req.headers['if-none-match'] || null,
    
    // 安全相关
    dnt: req.headers['dnt'] || null, // Do Not Track
    secFetchSite: req.headers['sec-fetch-site'] || null,
    secFetchMode: req.headers['sec-fetch-mode'] || null,
    secFetchUser: req.headers['sec-fetch-user'] || null,
    secFetchDest: req.headers['sec-fetch-dest'] || null,
    
    // 其他
    upgradeInsecureRequests: req.headers['upgrade-insecure-requests'] || null,
    xRequestedWith: req.headers['x-requested-with'] || null
  };
}

/**
 * 验证和清理设备信息（确保数据准确性）
 * @param {Object} deviceInfo - 前端提交的设备信息
 * @returns {Object} 验证后的设备信息
 */
function validateDeviceInfo(deviceInfo) {
  // 深拷贝，避免修改原对象
  const validated = JSON.parse(JSON.stringify(deviceInfo));
  
  // 验证和清理函数
  const cleanString = (str, defaultValue = '未知') => {
    if (typeof str !== 'string' || str.trim() === '') {
      return defaultValue;
    }
    // 限制字符串长度，防止恶意数据
    return str.substring(0, 500);
  };
  
  const cleanNumber = (num, defaultValue = 0) => {
    const n = Number(num);
    return isNaN(n) ? defaultValue : n;
  };
  
  // 验证设备信息结构
  if (!validated.device) validated.device = {};
  if (!validated.os) validated.os = {};
  if (!validated.browser) validated.browser = {};
  
  // 清理字符串字段
  if (validated.device) {
    validated.device.brand = cleanString(validated.device.brand);
    validated.device.model = cleanString(validated.device.model);
    validated.device.type = cleanString(validated.device.type);
  }
  
  if (validated.os) {
    validated.os.name = cleanString(validated.os.name);
    validated.os.version = cleanString(validated.os.version);
  }
  
  if (validated.browser) {
    validated.browser.name = cleanString(validated.browser.name);
    validated.browser.version = cleanString(validated.browser.version);
    validated.browser.major = cleanString(validated.browser.major);
  }
  
  // 验证数字字段
  if (validated.screen) {
    validated.screen.width = cleanNumber(validated.screen.width);
    validated.screen.height = cleanNumber(validated.screen.height);
    validated.screen.pixelRatio = cleanNumber(validated.screen.pixelRatio, 1);
  }
  
  return validated;
}

app.post('/api/saveDeviceInfo', async (req, res) => {
  try {
    // 1. 获取请求数据
    let deviceInfo = req.body;
    const userAgent = req.headers['user-agent'] || '未知';
    
    // 2. 格式校验
    if (!deviceInfo || typeof deviceInfo !== 'object' || Object.keys(deviceInfo).length === 0) {
      return res.status(400).json({
        code: 400,
        msg: '设备信息不能为空',
        data: null
      });
    }
    
    // 3. 验证和清理设备信息（确保数据准确性）
    deviceInfo = validateDeviceInfo(deviceInfo);
    
    // 4. 获取客户端真实 IP
    const clientIP = getClientIP(req);
    
    // 5. 获取HTTP请求头信息（扩展）
    const requestHeaders = getRequestHeaders(req);
    
    // 6. 检测环境
    const isWeChat = /MicroMessenger/i.test(userAgent);
    const isMobile = /Mobile|Android|iPhone|iPad/i.test(userAgent);
    
    console.log(`收到设备信息请求`);
    console.log(`  客户端IP: ${clientIP}`);
    console.log(`  来源: ${requestHeaders.referer}`);
    console.log(`  是否微信: ${isWeChat ? '是' : '否'}`);
    console.log(`  是否移动端: ${isMobile ? '是' : '否'}`);
    console.log(`  User Agent: ${userAgent.substring(0, 100)}...`);
    
    // 7. 获取 IP 地理位置（异步查询，不阻塞主流程）
    const location = await getIPLocation(clientIP);
    
    // 8. 生成时间信息
    const timeInfo = getFormattedTime();
    
    // 9. 构建完整记录对象
    const fullRecord = {
      // 时间信息
      timestamp: timeInfo.timestamp,
      formattedTime: timeInfo.formattedTime,
      
      // IP和地理位置
      ip: clientIP,
      location: location,
      
      // HTTP请求头信息
      requestHeaders: requestHeaders,
      
      // 环境检测
      environment: {
        isWeChat: isWeChat,
        isMobile: isMobile,
        protocol: req.protocol,
        method: req.method,
        httpVersion: req.httpVersion
      },
      
      // 设备信息（已验证和清理）
      deviceInfo: deviceInfo
    };
    
    // 10. 写入本地文件和MySQL数据库（并行执行）
    await Promise.all([
      saveToFile(fullRecord, userAgent),
      saveToDatabase(fullRecord)
    ]);
    
    // 11. 返回成功响应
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

// ==================== 管理后台API接口 ====================

/**
 * GET /api/admin/list
 * 分页查询设备信息列表
 */
app.get('/api/admin/list', async (req, res) => {
  try {
    if (!dbPool) {
      return res.status(503).json({
        code: 503,
        msg: '数据库未连接',
        data: null
      });
    }
    
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const offset = (page - 1) * pageSize;
    
    // 查询条件
    const whereConditions = [];
    const whereValues = [];
    
    if (req.query.ip) {
      whereConditions.push('ip_address LIKE ?');
      whereValues.push(`%${req.query.ip}%`);
    }
    if (req.query.deviceBrand) {
      whereConditions.push('device_brand LIKE ?');
      whereValues.push(`%${req.query.deviceBrand}%`);
    }
    if (req.query.osName) {
      whereConditions.push('os_name = ?');
      whereValues.push(req.query.osName);
    }
    if (req.query.browserName) {
      whereConditions.push('browser_name = ?');
      whereValues.push(req.query.browserName);
    }
    if (req.query.isWechat !== undefined) {
      whereConditions.push('is_wechat = ?');
      whereValues.push(req.query.isWechat === 'true' ? 1 : 0);
    }
    
    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';
    
    // 查询总数
    const [countResult] = await dbPool.execute(
      `SELECT COUNT(*) as total FROM device_records ${whereClause}`,
      whereValues
    );
    const total = countResult[0].total;
    
    // 查询列表
    const [rows] = await dbPool.execute(
      `SELECT 
        id, created_at, ip_address, country, city, isp,
        device_brand, device_model, device_type,
        os_name, os_version,
        browser_name, browser_version,
        is_wechat, is_mobile,
        screen_width, screen_height,
        timezone, language
      FROM device_records 
      ${whereClause}
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?`,
      [...whereValues, pageSize, offset]
    );
    
    res.json({
      code: 200,
      msg: '查询成功',
      data: {
        list: rows,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
    
  } catch (error) {
    console.error('查询列表失败:', error);
    res.status(500).json({
      code: 500,
      msg: '查询失败: ' + error.message,
      data: null
    });
  }
});

/**
 * GET /api/admin/detail/:id
 * 查询设备信息详情
 */
app.get('/api/admin/detail/:id', async (req, res) => {
  try {
    if (!dbPool) {
      return res.status(503).json({
        code: 503,
        msg: '数据库未连接',
        data: null
      });
    }
    
    const id = parseInt(req.params.id);
    
    const [rows] = await dbPool.execute(
      'SELECT * FROM device_records WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        code: 404,
        msg: '记录不存在',
        data: null
      });
    }
    
    const record = rows[0];
    
    // 解析JSON字段（MySQL 5.7中JSON字段存储为TEXT，需要手动解析）
    if (record.full_data) {
      try {
        // MySQL 5.7中JSON字段实际存储为TEXT字符串，需要解析
        record.full_data = typeof record.full_data === 'string' 
          ? JSON.parse(record.full_data) 
          : (typeof record.full_data === 'object' ? record.full_data : null);
      } catch (e) {
        console.warn('解析full_data失败:', e.message);
        record.full_data = null;
      }
    }
    
    if (record.request_headers) {
      try {
        record.request_headers = typeof record.request_headers === 'string'
          ? JSON.parse(record.request_headers)
          : (typeof record.request_headers === 'object' ? record.request_headers : null);
      } catch (e) {
        console.warn('解析request_headers失败:', e.message);
        record.request_headers = null;
      }
    }
    
    if (record.languages) {
      try {
        record.languages = typeof record.languages === 'string'
          ? JSON.parse(record.languages)
          : (Array.isArray(record.languages) ? record.languages : []);
      } catch (e) {
        console.warn('解析languages失败:', e.message);
        record.languages = [];
      }
    }
    
    res.json({
      code: 200,
      msg: '查询成功',
      data: record
    });
    
  } catch (error) {
    console.error('查询详情失败:', error);
    res.status(500).json({
      code: 500,
      msg: '查询失败: ' + error.message,
      data: null
    });
  }
});

/**
 * GET /api/admin/stats
 * 获取统计信息
 */
app.get('/api/admin/stats', async (req, res) => {
  try {
    if (!dbPool) {
      return res.status(503).json({
        code: 503,
        msg: '数据库未连接',
        data: null
      });
    }
    
    const [totalResult] = await dbPool.execute('SELECT COUNT(*) as total FROM device_records');
    const [wechatResult] = await dbPool.execute('SELECT COUNT(*) as total FROM device_records WHERE is_wechat = 1');
    const [mobileResult] = await dbPool.execute('SELECT COUNT(*) as total FROM device_records WHERE is_mobile = 1');
    const [todayResult] = await dbPool.execute('SELECT COUNT(*) as total FROM device_records WHERE DATE(created_at) = CURDATE()');
    
    res.json({
      code: 200,
      msg: '查询成功',
      data: {
        total: totalResult[0].total,
        wechat: wechatResult[0].total,
        mobile: mobileResult[0].total,
        today: todayResult[0].total
      }
    });
    
  } catch (error) {
    console.error('查询统计失败:', error);
    res.status(500).json({
      code: 500,
      msg: '查询失败: ' + error.message,
      data: null
    });
  }
});

// ==================== 启动服务 ====================

// 初始化数据库连接
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log(`设备信息采集服务已启动`);
    console.log(`服务地址: http://localhost:${PORT}`);
    console.log(`前端页面: http://localhost:${PORT}/index.html`);
    console.log(`管理后台: http://localhost:${PORT}/infogetadmin`);
    console.log(`存储文件: ${RECORD_FILE}`);
    console.log('='.repeat(60));
  });
}).catch(err => {
  console.error('服务启动失败:', err);
  process.exit(1);
});

// 优雅退出处理
process.on('SIGINT', () => {
  console.log('\n服务正在关闭...');
  process.exit(0);
});
