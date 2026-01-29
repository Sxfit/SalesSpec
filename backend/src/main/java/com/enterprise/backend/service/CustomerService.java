package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.dto.ConvertLeadToCustomerRequest;
import com.enterprise.backend.entity.Customer;

/**
 * 客户服务接口（线索转客户）
 *
 * @author Enterprise
 */
public interface CustomerService extends IService<Customer> {

    /**
     * 将线索转化为客户（单条或批量合并）
     *
     * @param request  转化请求（线索ID列表、客户信息等）
     * @param userId   当前用户ID（用于权限校验）
     * @param userName 当前用户姓名（用于历史记录）
     * @param deptId   当前用户部门ID（用于权限校验）
     * @param isManager 是否为管理员/主管
     * @return 创建的客户
     */
    Customer convertFromLeads(ConvertLeadToCustomerRequest request, Long userId, String userName, Long deptId, boolean isManager);
}
