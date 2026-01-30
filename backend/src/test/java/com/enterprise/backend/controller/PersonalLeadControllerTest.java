package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.security.UserContextHolder;
import com.enterprise.backend.common.util.JwtUtil;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import com.enterprise.backend.service.PersonalLeadService;
import com.enterprise.backend.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 个人线索控制器测试
 *
 * @author Enterprise
 */
@WebMvcTest(
    controllers = PersonalLeadController.class,
    excludeAutoConfiguration = {
        org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
    })
class PersonalLeadControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PersonalLeadService personalLeadService;

    @MockBean
    private LeadStatusHistoryMapper leadStatusHistoryMapper;

    @MockBean
    private UserContextHolder userContextHolder;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private Lead lead;

    @BeforeEach
    void setUp() {
        lead = new Lead();
        lead.setId(1L);
        lead.setLeadNo("L001");
        lead.setCustomerName("测试品牌");
        lead.setBrandCountry("CN");
        lead.setContactPhone("13800138000");
        lead.setLeadSource("官网");
        lead.setLeadStatus("PENDING");
        lead.setOwnerId(10L);
        lead.setOwnerName("张三");
    }

    @Test
    void testPage_Success() throws Exception {
        Page<Lead> page = new Page<>(1, 20);
        List<Lead> records = new ArrayList<>();
        records.add(lead);
        page.setRecords(records);
        page.setTotal(1);

        when(personalLeadService.page(any(Page.class), any())).thenReturn(page);

        mockMvc.perform(
                get("/personal-leads/page")
                    .param("current", "1")
                    .param("size", "20")
                    .param("userId", "10")
                    .param("deptId", "1")
                    .param("isManager", "false"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.records").isArray())
            .andExpect(jsonPath("$.data.total").value(1));

        verify(personalLeadService, times(1)).page(any(Page.class), any());
    }

    @Test
    void testGetById_Success() throws Exception {
        when(personalLeadService.hasPermission(1L, 10L, 1L, false)).thenReturn(true);
        when(personalLeadService.getById(1L)).thenReturn(lead);

        mockMvc.perform(
                get("/personal-leads/{id}", 1L)
                    .param("userId", "10")
                    .param("deptId", "1")
                    .param("isManager", "false"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.customerName").value("测试品牌"));

        verify(personalLeadService, times(1)).hasPermission(1L, 10L, 1L, false);
        verify(personalLeadService, times(1)).getById(1L);
    }

    @Test
    void testCreate_Success() throws Exception {
        doNothing().when(personalLeadService).createPersonalLead(any(Lead.class), eq(10L), eq("张三"), eq(1L));

        mockMvc.perform(
                post("/personal-leads")
                    .param("userId", "10")
                    .param("userName", "张三")
                    .param("deptId", "1")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(lead)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(personalLeadService, times(1)).createPersonalLead(any(Lead.class), eq(10L), eq("张三"), eq(1L));
    }

    @Test
    void testUpdate_Success() throws Exception {
        doNothing().when(personalLeadService).updatePersonalLead(any(Lead.class), eq(10L), eq(1L), eq(false));

        mockMvc.perform(
                put("/personal-leads/{id}", 1L)
                    .param("userId", "10")
                    .param("deptId", "1")
                    .param("isManager", "false")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(lead)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(personalLeadService, times(1)).updatePersonalLead(any(Lead.class), eq(10L), eq(1L), eq(false));
    }

    @Test
    void testRelease_Success() throws Exception {
        doNothing().when(personalLeadService).releaseLeads(anyList(), eq(10L), eq(1L), eq(false));

        mockMvc.perform(
                post("/personal-leads/release")
                    .param("userId", "10")
                    .param("deptId", "1")
                    .param("isManager", "false")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("[1,2,3]"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(personalLeadService, times(1)).releaseLeads(anyList(), eq(10L), eq(1L), eq(false));
    }

    @Test
    void testStatistics_Success() throws Exception {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", 10L);
        stats.put("pending", 3L);
        stats.put("following", 5L);
        stats.put("converted", 2L);

        when(personalLeadService.count(any())).thenReturn(10L, 3L, 5L, 2L);

        mockMvc.perform(
                get("/personal-leads/statistics")
                    .param("userId", "10")
                    .param("deptId", "1")
                    .param("isManager", "false"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data").exists());
    }
}
