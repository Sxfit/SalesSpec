-- 企业级后端框架初始化脚本

-- 创建数据库(如果不存在)
CREATE DATABASE IF NOT EXISTS enterprise_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE enterprise_dev;

-- 创建用户表
CREATE TABLE IF NOT EXISTS `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0=禁用, 1=启用)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_email` (`email`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 插入测试数据(密码: 123456, 已使用 BCrypt 加密)
INSERT INTO `sys_user` (`username`, `password`, `nickname`, `email`, `phone`, `status`) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', '管理员', 'quany@live.com', '15201142325', 1),
('user', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', '普通用户', 'ourquany@gmail.com', '13800138001', 1)
ON DUPLICATE KEY UPDATE `username` = VALUES(`username`);


-- =============================================
-- 1. 数据字典表
-- =============================================

-- 数据字典表
CREATE TABLE IF NOT EXISTS `sys_dict` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `dict_code` varchar(50) NOT NULL COMMENT '字典编码',
  `dict_name` varchar(100) NOT NULL COMMENT '字典名称',
  `dict_type` varchar(50) NOT NULL COMMENT '字典类型',
  `description` varchar(255) DEFAULT NULL COMMENT '描述',
  `sort_order` int DEFAULT 0 COMMENT '排序',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0=禁用, 1=启用)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dict_code` (`dict_code`),
  KEY `idx_dict_type` (`dict_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据字典表';

-- 数据字典项表
CREATE TABLE IF NOT EXISTS `sys_dict_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `dict_id` bigint NOT NULL COMMENT '字典ID',
  `item_code` varchar(50) NOT NULL COMMENT '字典项编码',
  `item_name` varchar(100) NOT NULL COMMENT '字典项名称',
  `item_value` varchar(100) NOT NULL COMMENT '字典项值',
  `sort_order` int DEFAULT 0 COMMENT '排序',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0=禁用, 1=启用)',
  `remark` varchar(255) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  KEY `idx_dict_id` (`dict_id`),
  KEY `idx_item_code` (`item_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据字典项表';

-- =============================================
-- 2. 销售线索表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_lead` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `lead_no` varchar(50) NOT NULL COMMENT '线索编号',
  `customer_name` varchar(200) NOT NULL COMMENT '客户名称',
  `brand_country` varchar(50) DEFAULT NULL COMMENT '品牌国家/地区(如CN/US/SG等国家代码或名称)',
  `contact_name` varchar(100) DEFAULT NULL COMMENT '联系人姓名',
  `contact_phone` varchar(20) NOT NULL COMMENT '联系电话',
  `contact_email` varchar(100) DEFAULT NULL COMMENT '联系邮箱',
  `contact_wechat` varchar(100) DEFAULT NULL COMMENT '微信号',
  `company_address` varchar(500) DEFAULT NULL COMMENT '公司地址',
  `industry` varchar(100) DEFAULT NULL COMMENT '所属行业',
  `company_size` varchar(50) DEFAULT NULL COMMENT '公司规模',
  `lead_source` varchar(50) DEFAULT NULL COMMENT '线索来源(线上广告/展会/推荐/自主开发/其他)',
  `referrer` varchar(100) DEFAULT NULL COMMENT '介绍人',
  `activity_name` varchar(200) DEFAULT NULL COMMENT '活动名称',
  `lead_status` varchar(50) NOT NULL DEFAULT 'NEW' COMMENT '线索状态(NEW=新线索, FOLLOWING=跟进中, CONVERTED=已转换, CLOSED=已关闭, INVALID=无效)',
  `requirement_desc` text COMMENT '需求描述',
  `budget_amount` decimal(18,2) DEFAULT NULL COMMENT '预算金额',
  `expected_close_date` date DEFAULT NULL COMMENT '预计成交日期',
  `owner_id` bigint DEFAULT NULL COMMENT '负责人ID',
  `owner_name` varchar(50) DEFAULT NULL COMMENT '负责人姓名',
  `department_id` bigint DEFAULT NULL COMMENT '所属部门ID',
  `priority` varchar(20) DEFAULT 'MEDIUM' COMMENT '优先级(HIGH=高, MEDIUM=中, LOW=低)',
  `tags` varchar(500) DEFAULT NULL COMMENT '标签(多个标签用逗号分隔)',
  `next_follow_time` datetime DEFAULT NULL COMMENT '下次跟进时间',
  `last_follow_time` datetime DEFAULT NULL COMMENT '最后跟进时间',
  `follow_count` int DEFAULT 0 COMMENT '跟进次数',
  `convert_time` datetime DEFAULT NULL COMMENT '转换时间',
  `customer_id` bigint DEFAULT NULL COMMENT '转化后的客户ID',
  `close_time` datetime DEFAULT NULL COMMENT '关闭时间',
  `close_reason` varchar(200) DEFAULT NULL COMMENT '关闭原因',
  `invalid_reason` varchar(200) DEFAULT NULL COMMENT '无效原因',
  `remark` varchar(1000) DEFAULT NULL COMMENT '备注',
  `source_url` varchar(1000) DEFAULT NULL COMMENT '来源URL(可跳转原链接)',
  `confidence_score` int DEFAULT NULL COMMENT '数据置信度评分(0-100)',
  `needs_review` tinyint(1) DEFAULT NULL COMMENT '是否需要人工复核(0=否,1=是)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lead_no` (`lead_no`),
  UNIQUE KEY `uk_customer_brand_country` (`customer_name`, `brand_country`),
  KEY `idx_customer_name` (`customer_name`),
  KEY `idx_contact_phone` (`contact_phone`),
  KEY `idx_owner_id` (`owner_id`),
  KEY `idx_lead_status` (`lead_status`),
  KEY `idx_lead_source` (`lead_source`),
  KEY `idx_lead_customer_id` (`customer_id`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_next_follow_time` (`next_follow_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售线索表';

-- =============================================
-- 3. 线索状态变更历史表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_lead_status_history` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `lead_id` bigint NOT NULL COMMENT '线索ID',
  `old_status` varchar(50) DEFAULT NULL COMMENT '原状态',
  `new_status` varchar(50) NOT NULL COMMENT '新状态',
  `change_reason` varchar(500) DEFAULT NULL COMMENT '变更原因',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人ID',
  `operator_name` varchar(50) DEFAULT NULL COMMENT '操作人姓名',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT 0 COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  KEY `idx_lead_id` (`lead_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='线索状态变更历史表';

-- =============================================
-- 4. 跟进记录表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_follow_up` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `follow_no` varchar(50) NOT NULL COMMENT '跟进编号',
  `lead_id` bigint DEFAULT NULL COMMENT '线索ID',
  `customer_id` bigint DEFAULT NULL COMMENT '客户ID',
  `opportunity_id` bigint DEFAULT NULL COMMENT '销售机会ID',
  `follow_type` varchar(50) NOT NULL COMMENT '跟进方式(PHONE=电话, EMAIL=邮件, VISIT=上门, WECHAT=微信, OTHER=其他)',
  `follow_content` text NOT NULL COMMENT '跟进内容',
  `follow_result` varchar(500) DEFAULT NULL COMMENT '跟进结果',
  `next_follow_time` datetime DEFAULT NULL COMMENT '下次跟进时间',
  `follow_date` datetime NOT NULL COMMENT '跟进时间',
  `follow_duration` int DEFAULT NULL COMMENT '跟进时长(分钟)',
  `contact_person` varchar(100) DEFAULT NULL COMMENT '联系人',
  `contact_position` varchar(100) DEFAULT NULL COMMENT '联系人职位',
  `visit_address` varchar(500) DEFAULT NULL COMMENT '拜访地址',
  `follower_id` bigint NOT NULL COMMENT '跟进人ID',
  `follower_name` varchar(50) NOT NULL COMMENT '跟进人姓名',
  `is_reminded` tinyint DEFAULT 0 COMMENT '是否已提醒(0=未提醒, 1=已提醒)',
  `attachment_count` int DEFAULT 0 COMMENT '附件数量',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_follow_no` (`follow_no`),
  KEY `idx_lead_id` (`lead_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_opportunity_id` (`opportunity_id`),
  KEY `idx_follower_id` (`follower_id`),
  KEY `idx_follow_date` (`follow_date`),
  KEY `idx_next_follow_time` (`next_follow_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='跟进记录表';

-- =============================================
-- 5. 客户表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_customer` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `customer_no` varchar(50) NOT NULL COMMENT '客户编号',
  `customer_name` varchar(200) NOT NULL COMMENT '客户名称',
  `customer_type` varchar(50) DEFAULT 'POTENTIAL' COMMENT '客户类型(POTENTIAL=潜在客户, ACTIVE=活跃客户, INACTIVE=非活跃客户)',
  `industry` varchar(100) DEFAULT NULL COMMENT '所属行业',
  `company_size` varchar(50) DEFAULT NULL COMMENT '公司规模',
  `legal_person` varchar(100) DEFAULT NULL COMMENT '法人代表',
  `registered_capital` decimal(18,2) DEFAULT NULL COMMENT '注册资本',
  `established_date` date DEFAULT NULL COMMENT '成立日期',
  `company_address` varchar(500) DEFAULT NULL COMMENT '公司地址',
  `billing_address` varchar(500) DEFAULT NULL COMMENT '开票地址',
  `tax_number` varchar(100) DEFAULT NULL COMMENT '税号',
  `enterprise_id_type` varchar(50) DEFAULT NULL COMMENT '企业识别码类型(CN_CREDIT_CODE/US_EIN/HK_BR/SG_UEN等)',
  `enterprise_id_number` varchar(100) DEFAULT NULL COMMENT '企业识别号码',
  `bank_name` varchar(200) DEFAULT NULL COMMENT '开户银行',
  `bank_account` varchar(100) DEFAULT NULL COMMENT '银行账号',
  `customer_level` varchar(50) DEFAULT 'NORMAL' COMMENT '客户等级(VIP=重要客户, KEY=关键客户, NORMAL=普通客户)',
  `customer_source` varchar(50) DEFAULT NULL COMMENT '客户来源',
  `owner_id` bigint DEFAULT NULL COMMENT '负责人ID',
  `owner_name` varchar(50) DEFAULT NULL COMMENT '负责人姓名',
  `department_id` bigint DEFAULT NULL COMMENT '所属部门ID',
  `first_contact_time` datetime DEFAULT NULL COMMENT '首次联系时间',
  `last_contact_time` datetime DEFAULT NULL COMMENT '最后联系时间',
  `contact_count` int DEFAULT 0 COMMENT '联系次数',
  `total_deal_amount` decimal(18,2) DEFAULT 0.00 COMMENT '累计成交金额',
  `deal_count` int DEFAULT 0 COMMENT '成交次数',
  `tags` varchar(500) DEFAULT NULL COMMENT '标签',
  `remark` varchar(1000) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_customer_no` (`customer_no`),
  UNIQUE KEY `uk_customer_name` (`customer_name`),
  UNIQUE KEY `uk_enterprise_id` (`enterprise_id_type`, `enterprise_id_number`),
  KEY `idx_customer_name` (`customer_name`),
  KEY `idx_owner_id` (`owner_id`),
  KEY `idx_customer_type` (`customer_type`),
  KEY `idx_customer_level` (`customer_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户表';

-- =============================================
-- 6. 客户联系人表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_customer_contact` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `customer_id` bigint NOT NULL COMMENT '客户ID',
  `contact_name` varchar(100) NOT NULL COMMENT '联系人姓名',
  `contact_position` varchar(100) DEFAULT NULL COMMENT '职位',
  `contact_phone` varchar(20) DEFAULT NULL COMMENT '手机号码',
  `contact_tel` varchar(20) DEFAULT NULL COMMENT '固定电话',
  `contact_email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `contact_wechat` varchar(100) DEFAULT NULL COMMENT '微信号',
  `contact_qq` varchar(20) DEFAULT NULL COMMENT 'QQ号',
  `is_primary` tinyint DEFAULT 0 COMMENT '是否主要联系人(0=否, 1=是)',
  `is_decision_maker` tinyint DEFAULT 0 COMMENT '是否决策人(0=否, 1=是)',
  `department` varchar(100) DEFAULT NULL COMMENT '所属部门',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_contact_name` (`contact_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户联系人表';

-- =============================================
-- 7. 销售机会表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_opportunity` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `opportunity_no` varchar(50) NOT NULL COMMENT '机会编号',
  `opportunity_name` varchar(200) NOT NULL COMMENT '机会名称',
  `customer_id` bigint NOT NULL COMMENT '客户ID',
  `customer_name` varchar(200) NOT NULL COMMENT '客户名称',
  `opportunity_stage` varchar(50) NOT NULL DEFAULT 'PROSPECT' COMMENT '销售阶段(PROSPECT=潜在客户, QUALIFIED=合格线索, PROPOSAL=方案报价, NEGOTIATION=商务谈判, WON=赢单, LOST=输单)',
  `opportunity_source` varchar(50) DEFAULT NULL COMMENT '机会来源',
  `expected_amount` decimal(18,2) NOT NULL COMMENT '预计金额',
  `actual_amount` decimal(18,2) DEFAULT NULL COMMENT '实际金额',
  `probability` int DEFAULT 50 COMMENT '成交概率(%)',
  `expected_close_date` date DEFAULT NULL COMMENT '预计成交日期',
  `actual_close_date` date DEFAULT NULL COMMENT '实际成交日期',
  `product_service` varchar(500) DEFAULT NULL COMMENT '产品/服务',
  `competitor` varchar(200) DEFAULT NULL COMMENT '竞争对手',
  `win_reason` varchar(500) DEFAULT NULL COMMENT '赢单原因',
  `loss_reason` varchar(500) DEFAULT NULL COMMENT '输单原因',
  `owner_id` bigint NOT NULL COMMENT '负责人ID',
  `owner_name` varchar(50) NOT NULL COMMENT '负责人姓名',
  `department_id` bigint DEFAULT NULL COMMENT '所属部门ID',
  `tags` varchar(500) DEFAULT NULL COMMENT '标签',
  `description` text COMMENT '机会描述',
  `remark` varchar(1000) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_opportunity_no` (`opportunity_no`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_owner_id` (`owner_id`),
  KEY `idx_opportunity_stage` (`opportunity_stage`),
  KEY `idx_expected_close_date` (`expected_close_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售机会表';

-- =============================================
-- 8. 销售阶段变更历史表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_opportunity_stage_history` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `opportunity_id` bigint NOT NULL COMMENT '机会ID',
  `old_stage` varchar(50) DEFAULT NULL COMMENT '原阶段',
  `new_stage` varchar(50) NOT NULL COMMENT '新阶段',
  `probability` int DEFAULT NULL COMMENT '成交概率(%)',
  `change_reason` varchar(500) DEFAULT NULL COMMENT '变更原因',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人ID',
  `operator_name` varchar(50) DEFAULT NULL COMMENT '操作人姓名',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_opportunity_id` (`opportunity_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售阶段变更历史表';

-- =============================================
-- 9. 附件表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_attachment` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `attachment_no` varchar(50) NOT NULL COMMENT '附件编号',
  `business_type` varchar(50) NOT NULL COMMENT '业务类型(LEAD=线索, CUSTOMER=客户, FOLLOW_UP=跟进记录, OPPORTUNITY=销售机会)',
  `business_id` bigint NOT NULL COMMENT '业务ID',
  `file_name` varchar(255) NOT NULL COMMENT '文件名',
  `file_type` varchar(50) NOT NULL COMMENT '文件类型',
  `file_size` bigint NOT NULL COMMENT '文件大小(字节)',
  `file_path` varchar(500) NOT NULL COMMENT '文件路径',
  `file_url` varchar(500) DEFAULT NULL COMMENT '文件URL',
  `uploader_id` bigint NOT NULL COMMENT '上传人ID',
  `uploader_name` varchar(50) NOT NULL COMMENT '上传人姓名',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_attachment_no` (`attachment_no`),
  KEY `idx_business` (`business_type`, `business_id`),
  KEY `idx_uploader_id` (`uploader_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='附件表';

-- =============================================
-- 10. 通知消息表
-- =============================================

CREATE TABLE IF NOT EXISTS `sys_notification` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `notification_no` varchar(50) NOT NULL COMMENT '通知编号',
  `receiver_id` bigint NOT NULL COMMENT '接收人ID',
  `receiver_name` varchar(50) DEFAULT NULL COMMENT '接收人姓名',
  `notification_type` varchar(50) NOT NULL COMMENT '通知类型(LEAD_ASSIGNED=线索分配, FOLLOW_UP_REMIND=跟进提醒, SYSTEM=系统消息)',
  `title` varchar(200) NOT NULL COMMENT '通知标题',
  `content` text NOT NULL COMMENT '通知内容',
  `business_type` varchar(50) DEFAULT NULL COMMENT '业务类型',
  `business_id` bigint DEFAULT NULL COMMENT '业务ID',
  `is_read` tinyint DEFAULT 0 COMMENT '是否已读(0=未读, 1=已读)',
  `read_time` datetime DEFAULT NULL COMMENT '阅读时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_no` (`notification_no`),
  KEY `idx_receiver_id` (`receiver_id`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知消息表';

-- =============================================
-- 11. 操作日志表
-- =============================================

CREATE TABLE IF NOT EXISTS `sys_operation_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `operation_no` varchar(50) NOT NULL COMMENT '操作编号',
  `operator_id` bigint NOT NULL COMMENT '操作人ID',
  `operator_name` varchar(50) NOT NULL COMMENT '操作人姓名',
  `operation_type` varchar(50) NOT NULL COMMENT '操作类型(CREATE=创建, UPDATE=更新, DELETE=删除, ASSIGN=分配, CONVERT=转换)',
  `business_type` varchar(50) NOT NULL COMMENT '业务类型',
  `business_id` bigint NOT NULL COMMENT '业务ID',
  `business_no` varchar(50) DEFAULT NULL COMMENT '业务编号',
  `operation_desc` varchar(500) NOT NULL COMMENT '操作描述',
  `old_value` text COMMENT '原值(JSON格式)',
  `new_value` text COMMENT '新值(JSON格式)',
  `request_ip` varchar(50) DEFAULT NULL COMMENT '请求IP',
  `request_method` varchar(10) DEFAULT NULL COMMENT '请求方法',
  `request_url` varchar(500) DEFAULT NULL COMMENT '请求URL',
  `execute_time` int DEFAULT NULL COMMENT '执行时长(毫秒)',
  `status` tinyint DEFAULT 1 COMMENT '操作状态(0=失败, 1=成功)',
  `error_msg` varchar(1000) DEFAULT NULL COMMENT '错误信息',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_operation_no` (`operation_no`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_business` (`business_type`, `business_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- =============================================
-- 初始化数据字典数据
-- =============================================

-- 线索来源字典
INSERT INTO `sys_dict` (`dict_code`, `dict_name`, `dict_type`, `description`) VALUES
('LEAD_SOURCE', '线索来源', 'LEAD_SOURCE', '销售线索来源渠道')
ON DUPLICATE KEY UPDATE `dict_name` = VALUES(`dict_name`);

INSERT INTO `sys_dict_item` (`dict_id`, `item_code`, `item_name`, `item_value`, `sort_order`) VALUES
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_SOURCE'), 'ONLINE_AD', '线上广告', '线上广告', 1),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_SOURCE'), 'EXHIBITION', '展会', '展会', 2),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_SOURCE'), 'REFERRAL', '客户推荐', '客户推荐', 3),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_SOURCE'), 'SELF_DEVELOPED', '自主开发', '自主开发', 4),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_SOURCE'), 'PARTNER', '合作伙伴', '合作伙伴', 5),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_SOURCE'), 'OTHER', '其他', '其他', 6)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- 线索状态字典
INSERT INTO `sys_dict` (`dict_code`, `dict_name`, `dict_type`, `description`) VALUES
('LEAD_STATUS', '线索状态', 'LEAD_STATUS', '销售线索状态')
ON DUPLICATE KEY UPDATE `dict_name` = VALUES(`dict_name`);

INSERT INTO `sys_dict_item` (`dict_id`, `item_code`, `item_name`, `item_value`, `sort_order`) VALUES
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_STATUS'), 'NEW', '新线索', '新线索', 1),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_STATUS'), 'FOLLOWING', '跟进中', '跟进中', 2),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_STATUS'), 'CONVERTED', '已转换', '已转换', 3),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_STATUS'), 'CLOSED', '已关闭', '已关闭', 4),
((SELECT id FROM sys_dict WHERE dict_code = 'LEAD_STATUS'), 'INVALID', '无效', '无效', 5)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- 销售阶段字典
INSERT INTO `sys_dict` (`dict_code`, `dict_name`, `dict_type`, `description`) VALUES
('OPPORTUNITY_STAGE', '销售阶段', 'OPPORTUNITY_STAGE', '销售机会阶段')
ON DUPLICATE KEY UPDATE `dict_name` = VALUES(`dict_name`);

INSERT INTO `sys_dict_item` (`dict_id`, `item_code`, `item_name`, `item_value`, `sort_order`) VALUES
((SELECT id FROM sys_dict WHERE dict_code = 'OPPORTUNITY_STAGE'), 'PROSPECT', '潜在客户', '潜在客户', 1),
((SELECT id FROM sys_dict WHERE dict_code = 'OPPORTUNITY_STAGE'), 'QUALIFIED', '合格线索', '合格线索', 2),
((SELECT id FROM sys_dict WHERE dict_code = 'OPPORTUNITY_STAGE'), 'PROPOSAL', '方案报价', '方案报价', 3),
((SELECT id FROM sys_dict WHERE dict_code = 'OPPORTUNITY_STAGE'), 'NEGOTIATION', '商务谈判', '商务谈判', 4),
((SELECT id FROM sys_dict WHERE dict_code = 'OPPORTUNITY_STAGE'), 'WON', '赢单', '赢单', 5),
((SELECT id FROM sys_dict WHERE dict_code = 'OPPORTUNITY_STAGE'), 'LOST', '输单', '输单', 6)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- 跟进方式字典
INSERT INTO `sys_dict` (`dict_code`, `dict_name`, `dict_type`, `description`) VALUES
('FOLLOW_TYPE', '跟进方式', 'FOLLOW_TYPE', '跟进记录方式')
ON DUPLICATE KEY UPDATE `dict_name` = VALUES(`dict_name`);

INSERT INTO `sys_dict_item` (`dict_id`, `item_code`, `item_name`, `item_value`, `sort_order`) VALUES
((SELECT id FROM sys_dict WHERE dict_code = 'FOLLOW_TYPE'), 'PHONE', '电话沟通', '电话沟通', 1),
((SELECT id FROM sys_dict WHERE dict_code = 'FOLLOW_TYPE'), 'EMAIL', '邮件', '邮件', 2),
((SELECT id FROM sys_dict WHERE dict_code = 'FOLLOW_TYPE'), 'VISIT', '上门拜访', '上门拜访', 3),
((SELECT id FROM sys_dict WHERE dict_code = 'FOLLOW_TYPE'), 'WECHAT', '微信沟通', '微信沟通', 4),
((SELECT id FROM sys_dict WHERE dict_code = 'FOLLOW_TYPE'), 'OTHER', '其他', '其他', 5)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- 客户等级字典
INSERT INTO `sys_dict` (`dict_code`, `dict_name`, `dict_type`, `description`) VALUES
('CUSTOMER_LEVEL', '客户等级', 'CUSTOMER_LEVEL', '客户等级分类')
ON DUPLICATE KEY UPDATE `dict_name` = VALUES(`dict_name`);

INSERT INTO `sys_dict_item` (`dict_id`, `item_code`, `item_name`, `item_value`, `sort_order`) VALUES
((SELECT id FROM sys_dict WHERE dict_code = 'CUSTOMER_LEVEL'), 'VIP', 'VIP客户', 'VIP客户', 1),
((SELECT id FROM sys_dict WHERE dict_code = 'CUSTOMER_LEVEL'), 'KEY', '关键客户', '关键客户', 2),
((SELECT id FROM sys_dict WHERE dict_code = 'CUSTOMER_LEVEL'), 'NORMAL', '普通客户', '普通客户', 3)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- 行业分类字典
INSERT INTO `sys_dict` (`dict_code`, `dict_name`, `dict_type`, `description`) VALUES
('INDUSTRY_TYPE', '行业分类', 'INDUSTRY_TYPE', '客户所属行业')
ON DUPLICATE KEY UPDATE `dict_name` = VALUES(`dict_name`);

INSERT INTO `sys_dict_item` (`dict_id`, `item_code`, `item_name`, `item_value`, `sort_order`) VALUES
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'IT', '信息技术', '信息技术', 1),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'FINANCE', '金融', '金融', 2),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'MANUFACTURE', '制造业', '制造业', 3),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'RETAIL', '零售', '零售', 4),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'EDUCATION', '教育', '教育', 5),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'HEALTHCARE', '医疗', '医疗', 6),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'REAL_ESTATE', '房地产', '房地产', 7),
((SELECT id FROM sys_dict WHERE dict_code = 'INDUSTRY_TYPE'), 'OTHER', '其他', '其他', 8)
ON DUPLICATE KEY UPDATE `item_name` = VALUES(`item_name`);

-- =============================================
-- 创建索引优化查询性能
-- =============================================

-- 复合索引: 线索查询优化
CREATE INDEX idx_lead_query ON crm_lead (lead_status, owner_id, create_time);

-- 复合索引: 跟进记录查询优化
CREATE INDEX idx_follow_query ON crm_follow_up (follower_id, follow_date);

-- 复合索引: 销售机会漏斗查询优化
CREATE INDEX idx_opportunity_funnel ON crm_opportunity (opportunity_stage, expected_amount);

-- 复合索引: 通知查询优化
CREATE INDEX idx_notification_query ON sys_notification (receiver_id, is_read, create_time);

-- =============================================
-- 12. 线索来源表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_lead_source` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID/来源ID',
  `source_name_key` varchar(100) NOT NULL COMMENT '来源名称多语言Key',
  `business_line` varchar(50) NOT NULL COMMENT '业务线(CHANNEL=渠道, DIRECT=直营, ALL=通用)',
  `source_type` varchar(50) DEFAULT NULL COMMENT '来源类型(内部/外部/第三方等)',
  `data_domain` varchar(50) DEFAULT NULL COMMENT '数据域(如CN=中国, GLOBAL=全球等)',
  `enabled` tinyint NOT NULL DEFAULT '1' COMMENT '启用状态(0=停用, 1=启用)',
  `external_visible` tinyint NOT NULL DEFAULT '0' COMMENT '外部可见(0=否, 1=是)',
  `description` varchar(200) DEFAULT NULL COMMENT '描述',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lead_source_name_key` (`source_name_key`),
  KEY `idx_lead_source_business_line` (`business_line`),
  KEY `idx_lead_source_enabled` (`enabled`),
  KEY `idx_lead_source_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='线索来源表';

-- =============================================
-- 13. 自动分配规则表(简化版,后续可按规格扩展字段)
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_assignment_rule` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID/规则ID',
  `rule_name` varchar(80) NOT NULL COMMENT '规则名称(不超过40中文或80英文字符)',
  `business_line` varchar(50) DEFAULT 'ALL' COMMENT '业务线(CHANNEL=渠道, DIRECT=直营, ALL=通用)',
  `assign_strategy` varchar(32) NOT NULL COMMENT '分配方式(RANDOM=随机平均, SEQUENCE=顺序平均, WEIGHTED=自定义比例)',
  `lead_source_codes` varchar(500) DEFAULT NULL COMMENT '适用线索来源编码列表(逗号分隔,与线索来源表对齐)',
  `target_owner_ids` varchar(1000) DEFAULT NULL COMMENT '目标员工ID列表(逗号分隔)',
  `target_owner_names` varchar(1000) DEFAULT NULL COMMENT '目标员工姓名列表(逗号分隔,与ID顺序对应)',
  `target_weights` varchar(1000) DEFAULT NULL COMMENT '自定义比例权重列表(逗号分隔,与ID顺序对应)',
  `recycle_mode` varchar(32) DEFAULT 'NONE' COMMENT '回收规则(NONE=不回收, SINGLE=单次回收)',
  `recycle_timeout_hours` int DEFAULT NULL COMMENT '回收超时时间(单位:小时,如7天=168小时)',
  `enabled` tinyint NOT NULL DEFAULT '1' COMMENT '分配规则启用状态(0=停用, 1=启用)',
  `recycle_enabled` tinyint NOT NULL DEFAULT '0' COMMENT '回收规则启用状态(0=停用, 1=启用)',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  KEY `idx_assignment_rule_name` (`rule_name`),
  KEY `idx_assignment_rule_enabled` (`enabled`),
  KEY `idx_assignment_rule_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='自动分配规则表';

-- =============================================
-- 14. 待办表
-- =============================================

CREATE TABLE IF NOT EXISTS `crm_todo` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `todo_no` varchar(50) NOT NULL COMMENT '待办编号',
  `todo_content` text NOT NULL COMMENT '待办内容(支持富文本,500字符)',
  `brand_name` varchar(200) DEFAULT NULL COMMENT '品牌名称',
  `brand_country` varchar(50) DEFAULT NULL COMMENT '品牌国家/地区',
  `contact_name` varchar(100) DEFAULT NULL COMMENT '联系人姓名',
  `company_name` varchar(200) DEFAULT NULL COMMENT '公司名称',
  `contact_phone` varchar(20) DEFAULT NULL COMMENT '联系方式(手机号或电话)',
  `start_time` datetime NOT NULL COMMENT '待办开始时间(UTC存储)',
  `end_time` datetime NOT NULL COMMENT '待办结束时间(UTC存储)',
  `todo_status` tinyint NOT NULL DEFAULT '0' COMMENT '待办状态(0=未完成, 1=已完成)',
  `visit_method` varchar(50) DEFAULT NULL COMMENT '拜访形式(1=电话沟通, 2=发邮件, 3=实地拜访, 4=微信沟通, 99=其他)',
  `lead_id` bigint DEFAULT NULL COMMENT '关联线索ID',
  `customer_id` bigint DEFAULT NULL COMMENT '关联客户ID',
  `participants` varchar(500) DEFAULT NULL COMMENT '参与人ID列表(逗号分隔)',
  `participant_names` varchar(500) DEFAULT NULL COMMENT '参与人姓名列表(逗号分隔)',
  `cooperation_intent` varchar(50) DEFAULT NULL COMMENT '合作意向(1=有意向, 0=无意向)',
  `sales_stage` varchar(50) DEFAULT NULL COMMENT '销售阶段(1=初步接触, 2=确定合作, 3=客户流失, 4=已注册)',
  `visit_time` datetime DEFAULT NULL COMMENT '访问时间',
  `visit_details` text COMMENT '访问详情',
  `todo_follow_record_id` bigint DEFAULT NULL COMMENT '待办跟进记录ID(完成待办时生成的跟进记录ID)',
  `belong_employee_id` bigint NOT NULL COMMENT '归属人员工ID(待办创建人)',
  `belong_employee_name` varchar(50) DEFAULT NULL COMMENT '归属人员工姓名',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人',
  `update_by` bigint DEFAULT NULL COMMENT '更新人',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除(0=未删除, 1=已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_todo_no` (`todo_no`),
  KEY `idx_lead_id` (`lead_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_belong_employee_id` (`belong_employee_id`),
  KEY `idx_todo_status` (`todo_status`),
  KEY `idx_start_time` (`start_time`),
  KEY `idx_end_time` (`end_time`),
  KEY `idx_brand_name` (`brand_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='待办表';


-- AI爬虫来源配置表（用于 AI 爬虫来源管理页面）
USE enterprise_dev;

CREATE TABLE IF NOT EXISTS `crm_ai_crawler_source` (
    `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `source_name` varchar(100) NOT NULL COMMENT '来源名称',
    `source_code` varchar(50) NOT NULL COMMENT '来源编码',
    `source_type` varchar(20) NOT NULL COMMENT '来源类型(DOMESTIC-国内/OVERSEAS-海外)',
    `region_code` varchar(10) DEFAULT NULL COMMENT '区域/国家代码',
    `target_url` varchar(500) DEFAULT NULL COMMENT '爬取目标URL',
    `api_base_url` varchar(500) DEFAULT NULL COMMENT 'API基础URL',
    `auth_type` varchar(20) DEFAULT 'NONE' COMMENT '认证类型',
    `auth_config` text COMMENT '认证配置(JSON格式)',
    `crawl_interval` int DEFAULT 1440 COMMENT '爬取间隔(分钟)',
    `batch_size` int DEFAULT 100 COMMENT '每次爬取数量限制',
    `headers_config` text COMMENT '请求头配置(JSON格式)',
    `request_delay` bigint DEFAULT 1000 COMMENT '请求间隔(毫秒)',
    `timeout` bigint DEFAULT 30000 COMMENT '超时时间(毫秒)',
    `retry_count` int DEFAULT 3 COMMENT '失败重试次数',
    `status` varchar(20) DEFAULT 'DISABLED' COMMENT '状态(ENABLED/DISABLED)',
    `ai_enabled` tinyint(1) DEFAULT 1 COMMENT '是否启用AI结构化处理',
    `ai_model_config` text COMMENT 'AI模型配置',
    `last_crawl_time` datetime DEFAULT NULL COMMENT '最后爬取时间',
    `last_crawl_result` varchar(20) DEFAULT NULL COMMENT '最后爬取结果',
    `last_crawl_message` text COMMENT '最后爬取结果消息',
    `total_crawled_count` bigint DEFAULT 0 COMMENT '累计爬取数量',
    `remark` varchar(500) DEFAULT NULL COMMENT '备注',
    `create_by` bigint DEFAULT NULL COMMENT '创建人ID',
    `create_by_name` varchar(100) DEFAULT NULL COMMENT '创建人姓名',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_by` bigint DEFAULT NULL COMMENT '更新人ID',
    `update_by_name` varchar(100) DEFAULT NULL COMMENT '更新人姓名',
    `update_time` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint(1) DEFAULT 0 COMMENT '是否删除(0-否,1-是)',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_source_code` (`source_code`),
    KEY `idx_source_type` (`source_type`),
    KEY `idx_region_code` (`region_code`),
    KEY `idx_status` (`status`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI爬虫来源配置表';


-- =============================================
-- 创建视图便于查询
-- =============================================

-- 线索统计视图
CREATE OR REPLACE VIEW v_lead_statistics AS
SELECT
    owner_id,
    owner_name,
    COUNT(*) as total_count,
    SUM(CASE WHEN lead_status = 'NEW' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN lead_status = 'FOLLOWING' THEN 1 ELSE 0 END) as following_count,
    SUM(CASE WHEN lead_status = 'CONVERTED' THEN 1 ELSE 0 END) as converted_count,
    SUM(CASE WHEN lead_status = 'CLOSED' THEN 1 ELSE 0 END) as closed_count,
    SUM(CASE WHEN lead_status = 'INVALID' THEN 1 ELSE 0 END) as invalid_count,
    SUM(COALESCE(budget_amount, 0)) as total_budget
FROM crm_lead
WHERE deleted = 0
GROUP BY owner_id, owner_name;

-- 销售漏斗视图
CREATE OR REPLACE VIEW v_sales_funnel AS
SELECT
    opportunity_stage,
    COUNT(*) as count,
    SUM(expected_amount) as total_amount,
    AVG(probability) as avg_probability
FROM crm_opportunity
WHERE deleted = 0 AND opportunity_stage NOT IN ('WON', 'LOST')
GROUP BY opportunity_stage
ORDER BY
    FIELD(opportunity_stage, 'PROSPECT', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION');




-- =============================================
-- 表设计说明
-- =============================================

/*
1. 命名规范:
   - 表名: crm_xxx (CRM相关表), sys_xxx (系统表)
   - 字段名: 使用下划线命名法
   - 索引名: idx_xxx (普通索引), uk_xxx (唯一索引)

2. 字段设计原则:
   - 主键: 使用bigint自增ID
   - 业务编号: xxx_no字段,使用varchar(50),全局唯一
   - 状态字段: 使用varchar存储枚举值,便于扩展
   - 金额字段: 使用decimal(18,2)保证精度
   - 时间字段: 使用datetime类型
   - 审计字段: create_time, update_time, create_by, update_by
   - 逻辑删除: deleted字段(0=未删除, 1=已删除)

3. 索引设计:
   - 主键索引: 自动创建
   - 唯一索引: 业务编号字段
   - 普通索引: 查询频繁的字段(状态,负责人,时间等)
   - 复合索引: 组合查询场景(状态+负责人+时间)

4. 数据字典使用:
   - 所有枚举类型都使用数据字典管理
   - 字典表: sys_dict (字典), sys_dict_item (字典项)
   - 便于灵活配置和扩展

5. 关联关系:
   - 线索 → 客户: 一对一(通过convert_time关联)
   - 客户 → 联系人: 一对多
   - 客户 → 销售机会: 一对多
   - 线索/客户/机会 → 跟进记录: 一对多
   - 所有业务对象 → 附件: 一对多

6. 扩展性:
   - 预留tags字段用于灵活打标签
   - 预留remark字段记录额外信息
   - 使用JSON格式存储复杂的历史数据(old_value, new_value)

7. 数据安全:
   - 敏感信息加密存储(手机号、身份证等)
   - 操作日志记录所有重要操作
   - 逻辑删除保证数据可追溯
*/
