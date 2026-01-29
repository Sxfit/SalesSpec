package com.enterprise.backend.common.gdpr;

import com.enterprise.backend.common.gdpr.GdprProcessingRecord.ActionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * GDPR 处理记录仓库
 *
 * @author Enterprise Team
 */
@Repository
public interface GdprProcessingRecordRepository extends JpaRepository<GdprProcessingRecord, Long> {

    /**
     * 根据数据主体查询处理记录
     */
    List<GdprProcessingRecord> findByDataSubjectIdAndDataSubjectTypeOrderByProcessedAtDesc(
            Long dataSubjectId, String dataSubjectType);

    /**
     * 根据处理动作类型查询
     */
    List<GdprProcessingRecord> findByActionTypeOrderByProcessedAtDesc(ActionType actionType);

    /**
     * 根据时间范围查询
     */
    List<GdprProcessingRecord> findByProcessedAtBetweenOrderByProcessedAtDesc(
            LocalDateTime start, LocalDateTime end);

    /**
     * 统计某类型的处理次数
     */
    long countByActionTypeAndProcessedAtAfter(ActionType actionType, LocalDateTime after);

    /**
     * 查找特定数据主体的特定操作
     */
    @Query("SELECT r FROM GdprProcessingRecord r WHERE " +
            "r.dataSubjectId = :dataSubjectId AND " +
            "r.dataSubjectType = :dataSubjectType AND " +
            "r.actionType = :actionType " +
            "ORDER BY r.processedAt DESC")
    List<GdprProcessingRecord> findByDataSubjectAndAction(
            @Param("dataSubjectId") Long dataSubjectId,
            @Param("dataSubjectType") String dataSubjectType,
            @Param("actionType") ActionType actionType);
}
