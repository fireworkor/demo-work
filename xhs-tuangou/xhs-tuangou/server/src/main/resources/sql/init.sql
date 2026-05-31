-- ============================================================
-- 红团团购小程序 数据库初始化脚本
-- MySQL 5.7+ / 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS hongtuan DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hongtuan;

-- ============================================================
-- 用户表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_user` (
  `id`               BIGINT       NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `red_note_open_id` VARCHAR(128) NOT NULL COMMENT '小红书 OpenID',
  `nickname`         VARCHAR(64)  NOT NULL DEFAULT '' COMMENT '昵称',
  `avatar_url`       VARCHAR(512) NOT NULL DEFAULT '' COMMENT '头像URL',
  `phone`            VARCHAR(20)           DEFAULT NULL COMMENT '手机号',
  `status`           TINYINT      NOT NULL DEFAULT 1 COMMENT '状态 1正常 0禁用',
  `create_time`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `update_time`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_open_id` (`red_note_open_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================================
-- 商家表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_merchant` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '商家ID',
  `name`        VARCHAR(128) NOT NULL COMMENT '商家名称',
  `logo`        VARCHAR(512)          DEFAULT NULL COMMENT 'Logo URL',
  `description` VARCHAR(512)          DEFAULT NULL COMMENT '简介',
  `phone`       VARCHAR(20)  NOT NULL COMMENT '商家手机号（登录账号）',
  `password`    VARCHAR(256)          DEFAULT NULL COMMENT '密码（预留）',
  `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态 1正常 0封禁',
  `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商家表';

-- ============================================================
-- 门店表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_store` (
  `id`          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '门店ID',
  `merchant_id` BIGINT        NOT NULL COMMENT '所属商家ID',
  `name`        VARCHAR(128)  NOT NULL COMMENT '门店名称',
  `logo`        VARCHAR(512)           DEFAULT NULL,
  `cover_image` VARCHAR(512)           DEFAULT NULL COMMENT '封面图',
  `images`      TEXT                   DEFAULT NULL COMMENT '图片列表JSON',
  `address`     VARCHAR(256)  NOT NULL COMMENT '地址',
  `city`        VARCHAR(64)   NOT NULL DEFAULT '' COMMENT '城市',
  `latitude`    DECIMAL(10,7)          DEFAULT NULL COMMENT '纬度',
  `longitude`   DECIMAL(10,7)          DEFAULT NULL COMMENT '经度',
  `phone`       VARCHAR(20)            DEFAULT NULL COMMENT '门店电话',
  `description` VARCHAR(512)           DEFAULT NULL,
  `tags`        VARCHAR(256)           DEFAULT NULL COMMENT '标签JSON',
  `category_id` VARCHAR(32)            DEFAULT NULL,
  `status`      TINYINT       NOT NULL DEFAULT 1,
  `create_time` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='门店表';

-- ============================================================
-- 商品表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_product` (
  `id`                 BIGINT         NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `merchant_id`        BIGINT         NOT NULL COMMENT '所属商家ID',
  `store_id`           BIGINT         NOT NULL COMMENT '主门店ID',
  `name`               VARCHAR(256)   NOT NULL COMMENT '商品名称',
  `images`             TEXT                    DEFAULT NULL COMMENT '图片JSON',
  `group_price`        DECIMAL(10,2)  NOT NULL COMMENT '团购价',
  `original_price`     DECIMAL(10,2)  NOT NULL COMMENT '划线原价',
  `stock`              INT            NOT NULL DEFAULT 999 COMMENT '库存',
  `sales_count`        INT            NOT NULL DEFAULT 0 COMMENT '已售数量',
  `tags`               VARCHAR(256)            DEFAULT NULL COMMENT '服务标签JSON',
  `validity_type`      VARCHAR(16)    NOT NULL DEFAULT 'days' COMMENT 'days/fixed',
  `validity_days`      INT                     DEFAULT 90,
  `validity_start`     DATETIME                DEFAULT NULL,
  `validity_end`       DATETIME                DEFAULT NULL,
  `usage_time_range`   VARCHAR(64)             DEFAULT '09:00-22:00',
  `applicable_stores`  TEXT                    DEFAULT NULL COMMENT '适用门店IDsJSON',
  `max_per_order`      INT            NOT NULL DEFAULT 5,
  `description`        TEXT                    DEFAULT NULL,
  `service_items`      TEXT                    DEFAULT NULL COMMENT '服务项JSON',
  `usage_rules`        TEXT                    DEFAULT NULL,
  `purchase_notes`     TEXT                    DEFAULT NULL,
  `status`             VARCHAR(8)     NOT NULL DEFAULT 'on' COMMENT 'on/off',
  `create_time`        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time`        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- ============================================================
-- 订单表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_order` (
  `id`                  BIGINT         NOT NULL AUTO_INCREMENT COMMENT '主键',
  `order_id`            VARCHAR(32)    NOT NULL COMMENT '订单号',
  `user_id`             BIGINT         NOT NULL COMMENT '用户ID',
  `merchant_id`         BIGINT         NOT NULL COMMENT '商家ID',
  `product_id`          BIGINT         NOT NULL COMMENT '商品ID',
  `store_id`            BIGINT         NOT NULL COMMENT '门店ID',
  `quantity`            INT            NOT NULL DEFAULT 1 COMMENT '购买份数',
  `total_amount`        DECIMAL(10,2)  NOT NULL COMMENT '实付金额',
  `discount_amount`     DECIMAL(10,2)  NOT NULL DEFAULT 0 COMMENT '优惠金额',
  `phone`               VARCHAR(20)             DEFAULT NULL COMMENT '用户手机号',
  `status`              VARCHAR(16)    NOT NULL DEFAULT 'pending_use' COMMENT '订单状态',
  `verification_code`   VARCHAR(32)    NOT NULL COMMENT '核销码',
  `qr_code_token`       VARCHAR(128)            DEFAULT NULL COMMENT '二维码动态Token',
  `qr_token_expire`     DATETIME                DEFAULT NULL COMMENT 'Token过期时间',
  `expire_time`         DATETIME                DEFAULT NULL COMMENT '核销码过期时间',
  `pay_time`            DATETIME                DEFAULT NULL,
  `wx_transaction_id`   VARCHAR(64)             DEFAULT NULL COMMENT '微信支付流水号',
  `refund_reason`       VARCHAR(256)            DEFAULT NULL,
  `refund_time`         DATETIME                DEFAULT NULL,
  `create_time`         DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time`         DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_verification_code` (`verification_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- ============================================================
-- 核销记录表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_verification_record` (
  `id`            BIGINT       NOT NULL AUTO_INCREMENT,
  `order_id`      VARCHAR(32)  NOT NULL COMMENT '订单号',
  `merchant_id`   BIGINT       NOT NULL,
  `store_id`      BIGINT                DEFAULT NULL,
  `verify_method` VARCHAR(16)  NOT NULL DEFAULT 'scan' COMMENT 'scan/manual',
  `verify_time`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='核销记录表';

-- ============================================================
-- Banner 表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_banner` (
  `id`         BIGINT       NOT NULL AUTO_INCREMENT,
  `image_url`  VARCHAR(512) NOT NULL,
  `link_type`  VARCHAR(16)           DEFAULT 'none' COMMENT 'product/store/none',
  `link_id`    VARCHAR(64)           DEFAULT NULL,
  `sort`       INT          NOT NULL DEFAULT 0,
  `status`     TINYINT      NOT NULL DEFAULT 1,
  `create_time` DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Banner表';

-- ============================================================
-- 分类表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_category` (
  `id`    VARCHAR(32)  NOT NULL COMMENT '分类ID',
  `name`  VARCHAR(32)  NOT NULL,
  `icon`  VARCHAR(16)  NOT NULL,
  `color` VARCHAR(16)  NOT NULL DEFAULT '#FFF0F2',
  `sort`  INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';

-- ============================================================
-- 短信验证码表
-- ============================================================
CREATE TABLE IF NOT EXISTS `ht_sms_code` (
  `id`          BIGINT      NOT NULL AUTO_INCREMENT,
  `phone`       VARCHAR(20) NOT NULL,
  `code`        VARCHAR(8)  NOT NULL,
  `expire_time` DATETIME    NOT NULL,
  `used`        TINYINT     NOT NULL DEFAULT 0,
  `create_time` DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='短信验证码';

-- ============================================================
-- 初始化数据
-- ============================================================

-- 分类
INSERT IGNORE INTO `ht_category` (`id`, `name`, `icon`, `color`, `sort`) VALUES
('cat1', '美发', '💇', '#FFF0F2', 1),
('cat2', '美甲', '💅', '#F0F5FF', 2),
('cat3', '美容', '🌸', '#FFF7E6', 3),
('cat4', '餐饮', '🍜', '#F6FFED', 4),
('cat5', '休闲', '☕', '#F9F0FF', 5),
('cat6', '更多', '🔍', '#F5F5F5', 6);

-- Banner
INSERT IGNORE INTO `ht_banner` (`image_url`, `link_type`, `link_id`, `sort`) VALUES
('https://picsum.photos/seed/banner1/750/328', 'none', NULL, 1),
('https://picsum.photos/seed/banner2/750/328', 'none', NULL, 2),
('https://picsum.photos/seed/banner3/750/328', 'none', NULL, 3);

-- 演示商家
INSERT IGNORE INTO `ht_merchant` (`id`, `name`, `logo`, `description`, `phone`) VALUES
(1, '薇娅美发沙龙', 'https://picsum.photos/seed/store1/100/100', '专业美发·高级感造型·10年品牌', '13900000001'),
(2, '莫奈法式美甲', 'https://picsum.photos/seed/store2/100/100', '法式美甲·精致手部护理', '13900000002'),
(3, '星野咖啡·精品手冲', 'https://picsum.photos/seed/store3/100/100', '精品单品咖啡·手冲·拉花', '13900000003');

-- 演示门店
INSERT IGNORE INTO `ht_store` (`id`, `merchant_id`, `name`, `logo`, `cover_image`, `images`, `address`, `city`, `latitude`, `longitude`, `phone`, `tags`, `category_id`) VALUES
(1, 1, '薇娅美发沙龙·静安店', 'https://picsum.photos/seed/store1/100/100', 'https://picsum.photos/seed/storecover1/750/420',
 '["https://picsum.photos/seed/storeimg1/750/420","https://picsum.photos/seed/storeimg2/750/420"]',
 '上海市静安区南京西路1288号', '上海', 31.2304, 121.4737, '021-62888888', '["到店团购","免预约"]', 'cat1'),
(2, 2, '莫奈法式美甲·黄浦店', 'https://picsum.photos/seed/store2/100/100', 'https://picsum.photos/seed/storecover2/750/420',
 '["https://picsum.photos/seed/storeimg3/750/420"]',
 '上海市黄浦区淮海中路688号', '上海', 31.2200, 121.4700, '021-53888888', '["到店团购","随时退"]', 'cat2'),
(3, 3, '星野咖啡·长宁店', 'https://picsum.photos/seed/store3/100/100', 'https://picsum.photos/seed/storecover3/750/420',
 '["https://picsum.photos/seed/storeimg4/750/420"]',
 '上海市长宁区古北路888号', '上海', 31.2050, 121.4100, '021-22888888', '["到店团购"]', 'cat5');

-- 演示商品
INSERT IGNORE INTO `ht_product` (`id`, `merchant_id`, `store_id`, `name`, `images`, `group_price`, `original_price`, `stock`, `sales_count`, `tags`, `validity_days`, `usage_time_range`, `applicable_stores`, `max_per_order`, `description`, `service_items`, `usage_rules`, `purchase_notes`, `status`) VALUES
(1, 1, 1, '薇娅沙龙·女士精剪造型套餐',
 '["https://picsum.photos/seed/prod1a/750/750","https://picsum.photos/seed/prod1b/750/750"]',
 9.90, 188.00, 200, 361,
 '["随时退","免预约","过期自动退"]', 90, '09:00-22:00',
 '[1]', 5,
 '专业发型师一对一服务，包含洗发、精剪、造型吹发',
 '[{"name":"普通发型师剪发","price":9.9},{"name":"高级发型师剪发","price":29.9},{"name":"首席发型师剪发","price":59.9}]',
 '每次消费限用1份，不可叠加其他优惠，不含染烫',
 '请提前预约，节假日可能需要排队；本券不可与其他优惠同时使用', 'on'),
(2, 2, 2, '莫奈法式美甲·精致美甲套餐',
 '["https://picsum.photos/seed/prod2a/750/750"]',
 29.90, 299.00, 50, 128,
 '["随时退","过期自动退"]', 60, '10:00-21:00',
 '[2]', 2,
 '法式美甲套餐，包含手部护理、美甲设计，专业美甲师服务',
 '[{"name":"素甲修护","price":29.9},{"name":"法式光疗甲","price":49.9}]',
 '每次消费限用1份', '请提前预约', 'on'),
(3, 3, 3, '星野咖啡·双人下午茶套餐',
 '["https://picsum.photos/seed/prod3a/750/750"]',
 19.90, 68.00, 500, 892,
 '["随时退"]', 30, '08:00-22:00',
 '[3]', 10,
 '精品手冲咖啡双人套餐，含招牌单品咖啡2杯+小食1份',
 '[{"name":"单人美式/拿铁","price":9.9},{"name":"双人下午茶套餐","price":19.9}]',
 '每次消费限用1份，周末节假日同样适用', '无需预约，到店出示核销码即可消费', 'on');
