-- 线索表：补充 source_url、confidence_score、needs_review（AI 爬虫/来源相关）
USE enterprise_dev;

ALTER TABLE `crm_lead`
  ADD COLUMN `source_url` varchar(1000) DEFAULT NULL COMMENT '来源URL(可跳转原链接)' AFTER `remark`,
  ADD COLUMN `confidence_score` int DEFAULT NULL COMMENT '数据置信度评分(0-100)' AFTER `source_url`,
  ADD COLUMN `needs_review` tinyint(1) DEFAULT NULL COMMENT '是否需要人工复核(0=否,1=是)' AFTER `confidence_score`;
