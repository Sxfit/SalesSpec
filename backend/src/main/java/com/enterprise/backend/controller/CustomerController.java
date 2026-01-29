package com.enterprise.backend.controller;

import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.dto.ConvertLeadToCustomerRequest;
import com.enterprise.backend.entity.Customer;
import com.enterprise.backend.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * 客户管理控制器（线索转客户）
 *
 * @author Enterprise
 */
@Tag(name = "客户管理", description = "线索转客户等接口")
@RestController
@RequestMapping("/customer")
@Validated
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @Operation(summary = "根据ID查询客户详情（用于「查看客户」跳转）")
    @GetMapping("/{id}")
    public Result<Customer> getById(@Parameter(description = "客户ID") @PathVariable Long id) {
        return Result.success(customerService.getById(id));
    }

    @Operation(summary = "线索转客户（单条或批量合并）")
    @PostMapping("/convert-from-leads")
    public Result<Customer> convertFromLeads(
            @Valid @RequestBody ConvertLeadToCustomerRequest request,
            @Parameter(description = "当前用户ID") @RequestParam Long userId,
            @Parameter(description = "当前用户姓名") @RequestParam(required = false) String userName,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Customer customer = customerService.convertFromLeads(request, userId, userName != null ? userName : "", deptId, isManager);
        return Result.success(customer);
    }
}
