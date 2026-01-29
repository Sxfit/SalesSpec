-- 分页查询优化：为列表默认排序字段添加索引，避免全表扫描与 filesort
-- 公海池列表默认按 update_time 降序
CREATE INDEX idx_update_time ON crm_lead(update_time);
