package com.enterprise.backend.common.audit;

import com.enterprise.backend.common.audit.AuditLog.ActionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 审计日志仓库
 *
 * @author Enterprise Team
 */
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long>,
        JpaSpecificationExecutor<AuditLog> {

    /**
     * 根据实体类型和ID查询
     */
    List<AuditLog> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(
            String entityType, Long entityId);

    /**
     * 根据操作人ID查询
     */
    Page<AuditLog> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    /**
     * 根据操作类型查询
     */
    Page<AuditLog> findByActionTypeOrderByCreatedAtDesc(ActionType actionType, Pageable pageable);

    /**
     * 根据时间范围查询
     */
    Page<AuditLog> findByCreatedAtBetweenOrderByCreatedAtDesc(
            LocalDateTime start, LocalDateTime end, Pageable pageable);

    /**
     * 根据实体类型查询
     */
    Page<AuditLog> findByEntityTypeOrderByCreatedAtDesc(String entityType, Pageable pageable);

    /**
     * 组合条件查询
     */
    @Query("SELECT a FROM AuditLog a WHERE " +
            "(:userId IS NULL OR a.userId = :userId) AND " +
            "(:actionType IS NULL OR a.actionType = :actionType) AND " +
            "(:entityType IS NULL OR a.entityType = :entityType) AND " +
            "(:startTime IS NULL OR a.createdAt >= :startTime) AND " +
            "(:endTime IS NULL OR a.createdAt <= :endTime) " +
            "ORDER BY a.createdAt DESC")
    Page<AuditLog> searchAuditLogs(
            @Param("userId") Long userId,
            @Param("actionType") ActionType actionType,
            @Param("entityType") String entityType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            Pageable pageable);

    /**
     * 查询实体的操作历史
     */
    @Query("SELECT a FROM AuditLog a WHERE " +
            "a.entityType = :entityType AND a.entityId = :entityId " +
            "ORDER BY a.createdAt DESC")
    List<AuditLog> findEntityHistory(
            @Param("entityType") String entityType,
            @Param("entityId") Long entityId);

    /**
     * 统计操作次数
     */
    @Query("SELECT a.actionType, COUNT(a) FROM AuditLog a " +
            "WHERE a.createdAt >= :startTime " +
            "GROUP BY a.actionType")
    List<Object[]> countByActionType(@Param("startTime") LocalDateTime startTime);
}
