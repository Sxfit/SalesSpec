-- 线索转客户能力：线索表增加关联客户、介绍人、活动名称；客户表增加企业识别码及唯一约束
-- 仅对已存在的旧库执行一次；新库请在 init.sql 中已包含对应字段时无需执行

USE enterprise_dev;

-- 线索表：转化后关联客户、多线索合并校验字段（无则添加，已有则跳过需手动）
ALTER TABLE `crm_lead`
  ADD COLUMN `customer_id` bigint DEFAULT NULL COMMENT '转化后的客户ID' AFTER `convert_time`,
  ADD COLUMN `referrer` varchar(100) DEFAULT NULL COMMENT '介绍人' AFTER `lead_source`,
  ADD COLUMN `activity_name` varchar(200) DEFAULT NULL COMMENT '活动名称' AFTER `referrer`;
ALTER TABLE `crm_lead` ADD KEY `idx_lead_customer_id` (`customer_id`);

-- 客户表：企业识别码（多国类型）
ALTER TABLE `crm_customer`
  ADD COLUMN `enterprise_id_type` varchar(50) DEFAULT NULL COMMENT '企业识别码类型(CN_CREDIT_CODE/US_EIN/HK_BR/SG_UEN等)' AFTER `tax_number`,
  ADD COLUMN `enterprise_id_number` varchar(100) DEFAULT NULL COMMENT '企业识别号码' AFTER `enterprise_id_type`;

-- 客户名称唯一、企业识别码唯一（若表中已有重复数据请先清理再执行）
-- ALTER TABLE `crm_customer` ADD UNIQUE KEY `uk_customer_name` (`customer_name`);
-- ALTER TABLE `crm_customer` ADD UNIQUE KEY `uk_enterprise_id` (`enterprise_id_type`, `enterprise_id_number`);
