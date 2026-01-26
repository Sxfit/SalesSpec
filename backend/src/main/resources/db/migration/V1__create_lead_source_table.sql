-- 线索来源表
CREATE TABLE `lead_source` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '来源ID(主键)',
  `source_name` VARCHAR(50) NOT NULL COMMENT '来源名称(唯一)',
  `source_type` VARCHAR(50) NOT NULL COMMENT '来源类型(系统预设/自定义)',
  `business_line` VARCHAR(20) NOT NULL COMMENT '业务线(渠道/直营/通用)',
  `enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '启用状态(0:停用 1:启用)',
  `externally_visible` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '外部可见(0:否 1:是)',
  `description` VARCHAR(200) COMMENT '描述',
  `created_by` VARCHAR(50) NOT NULL COMMENT '创建人',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_by` VARCHAR(50) COMMENT '更新人',
  `updated_at` DATETIME ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '逻辑删除(0:未删除 1:已删除)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_source_name` (`source_name`, `deleted`),
  KEY `idx_business_line` (`business_line`),
  KEY `idx_enabled` (`enabled`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_updated_at` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='线索来源表';
