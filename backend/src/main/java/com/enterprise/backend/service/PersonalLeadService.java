package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.Lead;

import java.util.List;

/**
 * 个人线索服务接口
 *
 * @author Enterprise
 */
public interface PersonalLeadService extends IService<Lead> {

    /**
     * 创建个人线索
     *
     * @param lead      线索实体
     * @param userId    当前用户ID
     * @param userName  当前用户姓名
     * @param deptId    当前用户部门ID
     */
    void createPersonalLead(Lead lead, Long userId, String userName, Long deptId);

    /**
     * 更新个人线索
     *
     * @param lead      线索实体
     * @param userId    当前用户ID（用于权限校验）
     * @param deptId    当前用户部门ID（用于权限校验）
     * @param isManager 是否为管理员/主管
     */
    void updatePersonalLead(Lead lead, Long userId, Long deptId, boolean isManager);

    /**
     * 更新线索状态
     *
     * @param leadId    线索ID
     * @param newStatus 新状态
     * @param userId    当前用户ID（用于权限校验）
     * @param deptId    当前用户部门ID（用于权限校验）
     * @param isManager 是否为管理员/主管
     */
    void updateLeadStatus(Long leadId, String newStatus, Long userId, Long deptId, boolean isManager);

    /**
     * 释放线索回公海池
     *
     * @param leadIds   线索ID列表
     * @param userId    当前用户ID（用于权限校验）
     * @param deptId    当前用户部门ID（用于权限校验）
     * @param isManager 是否为管理员/主管
     */
    void releaseLeads(List<Long> leadIds, Long userId, Long deptId, boolean isManager);

    /**
     * 检查用户是否有权限访问线索
     *
     * @param leadId 线索ID
     * @param userId 用户ID
     * @param deptId 用户部门ID
     * @param isManager 是否为管理员/主管
     * @return 是否有权限
     */
    boolean hasPermission(Long leadId, Long userId, Long deptId, boolean isManager);
}
