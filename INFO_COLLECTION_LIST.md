# 设备信息采集清单

本文档详细列出了项目中可以采集的所有用户信息，按类别分类说明。

## 📋 已实现的信息采集

### 1. 基础设备信息（UAParser解析）

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `device.brand` | 设备品牌 | Apple, Samsung, Huawei |
| `device.model` | 设备型号 | iPhone 13, Galaxy S21 |
| `device.type` | 设备类型 | mobile, tablet, desktop |

### 2. 操作系统信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `os.name` | 操作系统名称 | iOS, Android, Windows |
| `os.version` | 操作系统版本 | 17.0, 13.0, 10 |

### 3. 浏览器信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `browser.name` | 浏览器名称 | Safari, Chrome, WeChat |
| `browser.version` | 浏览器版本 | 17.0, 120.0 |
| `browser.major` | 浏览器主版本号 | 17, 120 |
| `browser.engine.name` | 浏览器引擎 | WebKit, Blink |
| `browser.engine.version` | 引擎版本 | 605.1.15 |

### 4. CPU和硬件信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `cpu.architecture` | CPU架构 | arm, x64, x86 |
| `cpu.cores` | CPU核心数（逻辑核心） | 4, 8, 16 |
| `cpu.deviceMemory` | 设备内存（GB，Chrome支持） | 4, 8, 16 |

### 5. 屏幕信息（扩展）

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `screen.width` | 屏幕宽度（像素） | 1920, 375 |
| `screen.height` | 屏幕高度（像素） | 1080, 812 |
| `screen.availWidth` | 可用宽度 | 1920, 375 |
| `screen.availHeight` | 可用高度 | 1040, 812 |
| `screen.pixelRatio` | 设备像素比 | 2, 3 |
| `screen.colorDepth` | 颜色深度 | 24, 32 |
| `screen.pixelDepth` | 像素深度 | 24, 32 |
| `screen.orientation.angle` | 屏幕旋转角度 | 0, 90, 180 |
| `screen.orientation.type` | 屏幕方向类型 | portrait, landscape |
| `screen.refreshRate` | 刷新率（Hz，如果支持） | 60, 120 |

### 6. 视口和窗口信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `viewport.viewportWidth` | 视口宽度（可见区域） | 375, 1920 |
| `viewport.viewportHeight` | 视口高度 | 667, 1080 |
| `viewport.outerWidth` | 窗口外部宽度 | 375, 1920 |
| `viewport.outerHeight` | 窗口外部高度 | 812, 1080 |
| `viewport.scrollX` | 水平滚动位置 | 0 |
| `viewport.scrollY` | 垂直滚动位置 | 0 |

### 7. 时区和时间信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `timezone.timezone` | 时区名称 | Asia/Shanghai, America/New_York |
| `timezone.timezoneOffset` | 时区偏移（分钟） | -480, 300 |
| `timezone.timezoneOffsetHours` | 时区偏移（小时） | 8, -5 |
| `timezone.localTime` | 本地时间字符串 | 2024-01-18 18:30:45 |
| `timezone.localDate` | 本地日期 | 2024/1/18 |
| `timezone.localTimeString` | 本地时间 | 18:30:45 |
| `timezone.utcTime` | UTC时间 | Thu, 18 Jan 2024 10:30:45 GMT |

### 8. 语言和区域信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `language.language` | 主要语言 | zh-CN, en-US |
| `language.languageCode` | 语言代码 | zh, en |
| `language.countryCode` | 国家代码 | CN, US |
| `language.languages` | 所有语言偏好（数组） | ["zh-CN", "zh", "en"] |
| `language.locale` | 区域设置 | zh-CN, en-US |

### 9. 网络连接信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `connection.effectiveType` | 网络类型 | 4g, 3g, wifi |
| `connection.downlink` | 下行速度（Mbps） | 10, 50 |
| `connection.rtt` | 往返时延（ms） | 50, 100 |
| `connection.saveData` | 省流模式 | true, false |
| `connection.type` | 连接类型 | wifi, cellular |
| `connection.onLine` | 在线状态 | true, false |

### 10. 浏览器功能支持

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `features.localStorage` | LocalStorage支持 | true, false |
| `features.sessionStorage` | SessionStorage支持 | true, false |
| `features.indexedDB` | IndexedDB支持 | true, false |
| `features.geolocation` | 地理位置API支持 | true, false |
| `features.serviceWorker` | Service Worker支持 | true, false |
| `features.webWorker` | Web Worker支持 | true, false |
| `features.webSocket` | WebSocket支持 | true, false |
| `features.webGL` | WebGL支持 | true, false |
| `features.webGL2` | WebGL2支持 | true, false |
| `features.touchEvents` | 触摸事件支持 | true, false |
| `features.pointerEvents` | 指针事件支持 | true, false |
| `features.fetch` | Fetch API支持 | true, false |
| `features.promise` | Promise支持 | true, false |
| `features.asyncFunction` | 异步函数支持 | true, false |

### 11. 设备指纹（用于设备识别）

#### Canvas指纹
| 字段 | 说明 | 示例值 |
|------|------|--------|
| `fingerprint.canvas.supported` | Canvas支持 | true, false |
| `fingerprint.canvas.fingerprint` | Canvas指纹（前100字符） | data:image/png;base64... |
| `fingerprint.canvas.fingerprintHash` | Canvas指纹哈希值 | a1b2c3d4... |

#### WebGL指纹
| 字段 | 说明 | 示例值 |
|------|------|--------|
| `fingerprint.webgl.supported` | WebGL支持 | true, false |
| `fingerprint.webgl.vendor` | GPU厂商 | Apple, Qualcomm |
| `fingerprint.webgl.renderer` | GPU渲染器 | Apple GPU, Adreno 650 |
| `fingerprint.webgl.version` | WebGL版本 | WebGL 1.0 |
| `fingerprint.webgl.unmaskedVendor` | 真实GPU厂商（如果支持） | Apple Inc. |
| `fingerprint.webgl.unmaskedRenderer` | 真实GPU渲染器（如果支持） | Apple M1 |
| `fingerprint.webgl.maxTextureSize` | 最大纹理尺寸 | 16384 |
| `fingerprint.webgl.maxVertexAttribs` | 最大顶点属性数 | 16 |

### 12. 性能信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `performance.supported` | 性能API支持 | true, false |
| `performance.navigation.type` | 导航类型 | 0(直接输入), 1(刷新), 2(前进/后退) |
| `performance.navigation.redirectCount` | 重定向次数 | 0, 1 |
| `performance.timing.domContentLoaded` | DOM加载时间（ms） | 500 |
| `performance.timing.loadComplete` | 页面完全加载时间（ms） | 1000 |
| `performance.timing.dnsTime` | DNS查询时间（ms） | 10 |
| `performance.timing.connectTime` | 连接时间（ms） | 50 |
| `performance.timing.requestTime` | 请求时间（ms） | 20 |
| `performance.timing.responseTime` | 响应时间（ms） | 100 |
| `performance.memory.usedJSHeapSize` | 已用JS堆内存（字节） | 10000000 |
| `performance.memory.totalJSHeapSize` | 总JS堆内存（字节） | 20000000 |
| `performance.memory.jsHeapSizeLimit` | JS堆内存限制（字节） | 2000000000 |

### 13. 其他信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `misc.userAgent` | 完整User Agent | Mozilla/5.0... |
| `misc.platform` | 平台信息 | MacIntel, Win32 |
| `misc.cookieEnabled` | Cookie支持 | true, false |
| `misc.maxTouchPoints` | 最大触摸点数 | 5, 10 |
| `misc.referer` | 来源页面 | https://example.com |
| `misc.url.full` | 完整URL | http://example.com/index.html |
| `misc.url.protocol` | 协议 | http:, https: |
| `misc.url.host` | 主机 | example.com:3099 |
| `misc.url.hostname` | 主机名 | example.com |
| `misc.url.pathname` | 路径 | /index.html |
| `misc.url.search` | 查询字符串 | ?param=value |

---

## 🔧 后端采集的额外信息

### HTTP请求头信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `requestHeaders.userAgent` | User-Agent头 | Mozilla/5.0... |
| `requestHeaders.referer` | Referer头 | https://example.com |
| `requestHeaders.origin` | Origin头 | https://example.com |
| `requestHeaders.host` | Host头 | example.com:3099 |
| `requestHeaders.acceptLanguage` | Accept-Language | zh-CN,zh;q=0.9,en;q=0.8 |
| `requestHeaders.acceptEncoding` | Accept-Encoding | gzip, deflate, br |
| `requestHeaders.accept` | Accept | text/html,application/xhtml+xml |
| `requestHeaders.acceptCharset` | Accept-Charset | UTF-8 |
| `requestHeaders.connection` | Connection | keep-alive |
| `requestHeaders.keepAlive` | Keep-Alive | timeout=5 |
| `requestHeaders.cacheControl` | Cache-Control | no-cache |
| `requestHeaders.dnt` | DNT（Do Not Track） | 1 |
| `requestHeaders.secFetchSite` | Sec-Fetch-Site | same-origin |
| `requestHeaders.secFetchMode` | Sec-Fetch-Mode | navigate |
| `requestHeaders.secFetchUser` | Sec-Fetch-User | ?1 |
| `requestHeaders.secFetchDest` | Sec-Fetch-Dest | document |
| `requestHeaders.upgradeInsecureRequests` | Upgrade-Insecure-Requests | 1 |
| `requestHeaders.xRequestedWith` | X-Requested-With | XMLHttpRequest |

### IP和地理位置信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `ip` | 客户端真实IP | 123.456.789.012 |
| `location.country` | 国家 | 中国 |
| `location.region` | 地区/省份 | 广东省 |
| `location.city` | 城市 | 深圳市 |
| `location.isp` | 运营商 | 中国电信 |

### 环境信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `environment.protocol` | 协议 | http, https |
| `environment.method` | 请求方法 | POST |
| `environment.httpVersion` | HTTP版本 | 1.1 |
| `environment.isWeChat` | 是否微信浏览器 | true, false |
| `environment.isMobile` | 是否移动端 | true, false |

### 时间信息

| 字段 | 说明 | 示例值 |
|------|------|--------|
| `timestamp` | Unix时间戳（秒） | 1705572645 |
| `formattedTime` | 格式化时间 | 2024-01-18 18:30:45 |

---

## 📊 信息统计

### 总计采集字段数
- **前端采集字段**: 80+ 个
- **后端采集字段**: 20+ 个
- **总计**: 100+ 个信息字段

### 信息类别分布
1. 设备信息：3个字段
2. 操作系统信息：2个字段
3. 浏览器信息：5个字段
4. CPU/硬件信息：3个字段
5. 屏幕信息：10个字段
6. 视口信息：6个字段
7. 时区信息：7个字段
8. 语言信息：5个字段
9. 网络信息：6个字段
10. 功能支持：13个字段
11. 设备指纹：10+个字段
12. 性能信息：10+个字段
13. 其他信息：8个字段
14. HTTP请求头：15+个字段
15. IP/地理位置：5个字段
16. 环境信息：5个字段

---

## 🔒 隐私和安全说明

### 已实现的安全措施

1. **数据验证**：所有输入数据都经过验证和清理
2. **字符串长度限制**：防止恶意超长数据
3. **类型检查**：确保数据类型正确
4. **错误处理**：完善的异常捕获机制

### 隐私建议

1. **合规使用**：遵守相关法律法规（GDPR、CCPA等）
2. **用户告知**：明确告知用户数据收集目的
3. **数据保护**：安全存储，防止泄露
4. **访问控制**：限制数据访问权限

---

## 📝 数据格式示例

每条记录包含以下结构：

```
================================================================================
[记录时间] 2024-01-18 18:30:45
[Unix时间戳] 1705572645

--- IP和地理位置信息 ---
[IP地址] 123.456.789.012
[地理位置] 中国 / 广东省 / 深圳市 / 中国电信

--- 环境信息 ---
[协议] http
[请求方法] POST
[HTTP版本] 1.1
[是否微信] 是
[是否移动端] 是

--- HTTP请求头信息 ---
[User-Agent] Mozilla/5.0...
[Referer] https://example.com
...

--- 完整设备信息（JSON格式） ---
{
  "device": { ... },
  "os": { ... },
  "browser": { ... },
  ...
}
================================================================================
```

---

## 🚀 使用建议

1. **数据分析**：利用丰富的字段进行用户行为分析
2. **设备识别**：结合Canvas和WebGL指纹进行设备识别
3. **安全防护**：通过IP和User Agent检测异常访问
4. **用户体验优化**：根据设备信息优化页面展示

---

**最后更新**: 2024-01-18
