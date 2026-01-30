-- 线索状态变更历史表：补充 BaseEntity 字段（update_time, create_by, update_by, deleted）
USE enterprise_dev;

ALTER TABLE `crm_lead_status_history`
  ADD COLUMN `update_time` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间' AFTER `create_time`,
  ADD COLUMN `create_by` bigint DEFAULT NULL COMMENT '创建人' AFTER `update_time`,
  ADD COLUMN `update_by` bigint DEFAULT NULL COMMENT '更新人' AFTER `create_by`,
  ADD COLUMN `deleted` tinyint NOT NULL DEFAULT 0 COMMENT '逻辑删除(0=未删除, 1=已删除)' AFTER `update_by`;
