-- 补丁：在已有库中创建 crm_todo 表（若 init 在添加该表之前已执行过，需手动运行此文件）
-- 使用方式: docker exec -i enterprise-mysql mysql -uroot -proot enterprise_dev < backend/docker/mysql/init/patch-crm_todo.sql

USE enterprise_dev;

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
