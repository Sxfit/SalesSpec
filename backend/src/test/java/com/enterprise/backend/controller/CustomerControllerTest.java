package com.enterprise.backend.controller;

import com.enterprise.backend.common.util.JwtUtil;
import com.enterprise.backend.dto.ConvertLeadToCustomerRequest;
import com.enterprise.backend.entity.Customer;
import com.enterprise.backend.service.CustomerService;
import com.enterprise.backend.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 客户管理控制器测试（线索转客户）
 *
 * @author Enterprise
 */
@WebMvcTest(
    controllers = CustomerController.class,
    excludeAutoConfiguration = {
        org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
    })
class CustomerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CustomerService customerService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private Customer customer;
    private ConvertLeadToCustomerRequest convertRequest;

    @BeforeEach
    void setUp() {
        customer = new Customer();
        customer.setId(1L);
        customer.setCustomerName("测试客户");
        customer.setCustomerType("国内客户");
        customer.setOwnerId(10L);
        customer.setOwnerName("张三");

        convertRequest = new ConvertLeadToCustomerRequest();
        convertRequest.setLeadIds(List.of(1L, 2L));
        convertRequest.setCustomerName("测试客户");
        convertRequest.setCustomerType("国内客户");
        convertRequest.setOwnerId(10L);
        convertRequest.setOwnerName("张三");
    }

    @Test
    void testGetById_Success() throws Exception {
        when(customerService.getById(1L)).thenReturn(customer);

        mockMvc.perform(get("/customer/{id}", 1L))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.customerName").value("测试客户"));

        verify(customerService, times(1)).getById(1L);
    }

    @Test
    void testConvertFromLeads_Success() throws Exception {
        when(customerService.convertFromLeads(
            any(ConvertLeadToCustomerRequest.class),
            eq(10L),
            eq("张三"),
            eq(1L),
            eq(false)))
            .thenReturn(customer);

        mockMvc.perform(
                post("/customer/convert-from-leads")
                    .param("userId", "10")
                    .param("userName", "张三")
                    .param("deptId", "1")
                    .param("isManager", "false")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(convertRequest)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.customerName").value("测试客户"));

        verify(customerService, times(1)).convertFromLeads(
            any(ConvertLeadToCustomerRequest.class),
            eq(10L),
            eq("张三"),
            eq(1L),
            eq(false));
    }
}
