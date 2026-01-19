-- 设备信息采集数据库表结构
-- MySQL 5.7.32 (兼容MySQL 5.7.8+)

-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS `infoget` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `infoget`;

-- 设备信息主表
CREATE TABLE IF NOT EXISTS `device_records` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `timestamp` BIGINT UNSIGNED NOT NULL COMMENT 'Unix时间戳（秒）',
  
  -- IP和地理位置信息
  `ip_address` VARCHAR(45) NOT NULL DEFAULT '' COMMENT '客户端IP地址',
  `country` VARCHAR(100) DEFAULT NULL COMMENT '国家',
  `region` VARCHAR(100) DEFAULT NULL COMMENT '地区/省份',
  `city` VARCHAR(100) DEFAULT NULL COMMENT '城市',
  `isp` VARCHAR(100) DEFAULT NULL COMMENT '运营商',
  
  -- 环境信息
  `protocol` VARCHAR(10) DEFAULT NULL COMMENT '协议（http/https）',
  `is_wechat` TINYINT(1) DEFAULT 0 COMMENT '是否微信浏览器（0否1是）',
  `is_mobile` TINYINT(1) DEFAULT 0 COMMENT '是否移动端（0否1是）',
  
  -- 设备基础信息
  `device_brand` VARCHAR(100) DEFAULT NULL COMMENT '设备品牌',
  `device_model` VARCHAR(100) DEFAULT NULL COMMENT '设备型号',
  `device_type` VARCHAR(50) DEFAULT NULL COMMENT '设备类型（mobile/tablet/desktop）',
  
  -- 操作系统信息
  `os_name` VARCHAR(50) DEFAULT NULL COMMENT '操作系统名称',
  `os_version` VARCHAR(50) DEFAULT NULL COMMENT '操作系统版本',
  
  -- 浏览器信息
  `browser_name` VARCHAR(50) DEFAULT NULL COMMENT '浏览器名称',
  `browser_version` VARCHAR(50) DEFAULT NULL COMMENT '浏览器版本',
  `browser_major` VARCHAR(10) DEFAULT NULL COMMENT '浏览器主版本号',
  `engine_name` VARCHAR(50) DEFAULT NULL COMMENT '浏览器引擎名称',
  `engine_version` VARCHAR(50) DEFAULT NULL COMMENT '浏览器引擎版本',
  
  -- CPU信息
  `cpu_architecture` VARCHAR(50) DEFAULT NULL COMMENT 'CPU架构',
  `cpu_cores` INT UNSIGNED DEFAULT NULL COMMENT 'CPU核心数',
  `device_memory` INT UNSIGNED DEFAULT NULL COMMENT '设备内存（GB）',
  
  -- 屏幕信息
  `screen_width` INT UNSIGNED DEFAULT NULL COMMENT '屏幕宽度（像素）',
  `screen_height` INT UNSIGNED DEFAULT NULL COMMENT '屏幕高度（像素）',
  `screen_avail_width` INT UNSIGNED DEFAULT NULL COMMENT '可用宽度',
  `screen_avail_height` INT UNSIGNED DEFAULT NULL COMMENT '可用高度',
  `device_pixel_ratio` DECIMAL(3,2) DEFAULT NULL COMMENT '设备像素比',
  `color_depth` INT UNSIGNED DEFAULT NULL COMMENT '颜色深度',
  `pixel_depth` INT UNSIGNED DEFAULT NULL COMMENT '像素深度',
  
  -- 视口信息
  `viewport_width` INT UNSIGNED DEFAULT NULL COMMENT '视口宽度',
  `viewport_height` INT UNSIGNED DEFAULT NULL COMMENT '视口高度',
  
  -- 时区和语言
  `timezone` VARCHAR(100) DEFAULT NULL COMMENT '时区',
  `timezone_offset` INT DEFAULT NULL COMMENT '时区偏移（分钟）',
  `language` VARCHAR(20) DEFAULT NULL COMMENT '主要语言',
  `languages` TEXT DEFAULT NULL COMMENT '所有语言偏好（JSON数组）',
  
  -- 网络信息
  `connection_type` VARCHAR(50) DEFAULT NULL COMMENT '网络类型',
  `connection_effective_type` VARCHAR(20) DEFAULT NULL COMMENT '网络有效类型',
  `is_online` TINYINT(1) DEFAULT 1 COMMENT '是否在线',
  
  -- 设备指纹
  `canvas_fingerprint_hash` VARCHAR(64) DEFAULT NULL COMMENT 'Canvas指纹哈希',
  `webgl_vendor` VARCHAR(200) DEFAULT NULL COMMENT 'WebGL GPU厂商',
  `webgl_renderer` VARCHAR(200) DEFAULT NULL COMMENT 'WebGL GPU渲染器',
  
  -- 完整JSON数据（存储所有详细信息）
  -- MySQL 5.7支持JSON类型，但为了更好的兼容性，使用TEXT存储JSON字符串
  `full_data` TEXT DEFAULT NULL COMMENT '完整设备信息JSON',
  
  -- User Agent
  `user_agent` TEXT DEFAULT NULL COMMENT 'User Agent字符串',
  
  -- HTTP请求头信息（JSON格式）
  `request_headers` TEXT DEFAULT NULL COMMENT 'HTTP请求头信息（JSON格式）',
  
  PRIMARY KEY (`id`),
  KEY `idx_ip` (`ip_address`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_device_brand` (`device_brand`),
  KEY `idx_os_name` (`os_name`),
  KEY `idx_browser_name` (`browser_name`),
  KEY `idx_is_wechat` (`is_wechat`),
  KEY `idx_is_mobile` (`is_mobile`),
  KEY `idx_canvas_hash` (`canvas_fingerprint_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备信息记录表';

-- 创建索引以优化查询性能
CREATE INDEX `idx_timestamp` ON `device_records` (`timestamp`);
CREATE INDEX `idx_country_city` ON `device_records` (`country`, `city`);
