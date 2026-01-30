package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.util.JwtUtil;
import com.enterprise.backend.entity.AssignmentRule;
import com.enterprise.backend.service.AssignmentRuleService;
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
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 自动分配规则控制器测试
 *
 * @author Enterprise
 */
@WebMvcTest(
    controllers = AssignmentRuleController.class,
    excludeAutoConfiguration = {
        org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
    })
class AssignmentRuleControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AssignmentRuleService assignmentRuleService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private AssignmentRule rule;

    @BeforeEach
    void setUp() {
        rule = new AssignmentRule();
        rule.setId(1L);
        rule.setRuleName("渠道随机分配");
        rule.setBusinessLine("CHANNEL");
        rule.setAssignStrategy("RANDOM");
        rule.setLeadSourceCodes("WEB,OFFLINE");
        rule.setTargetOwnerIds("1,2,3");
        rule.setTargetOwnerNames("张三,李四,王五");
        rule.setRecycleMode("SINGLE");
        rule.setRecycleTimeoutHours(168);
        rule.setEnabled(1);
        rule.setRecycleEnabled(1);
    }

    @Test
    void testPage_Success() throws Exception {
        Page<AssignmentRule> page = new Page<>(1, 20);
        List<AssignmentRule> records = new ArrayList<>();
        records.add(rule);
        page.setRecords(records);
        page.setTotal(1);

        when(assignmentRuleService.page(any(Page.class), any())).thenReturn(page);

        mockMvc.perform(
                get("/assignment-rules/page")
                    .param("current", "1")
                    .param("size", "20"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.records").isArray())
            .andExpect(jsonPath("$.data.total").value(1));

        verify(assignmentRuleService, times(1)).page(any(Page.class), any());
    }

    @Test
    void testGetById_Success() throws Exception {
        when(assignmentRuleService.getById(1L)).thenReturn(rule);

        mockMvc.perform(get("/assignment-rules/{id}", 1L))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.ruleName").value("渠道随机分配"))
            .andExpect(jsonPath("$.data.assignStrategy").value("RANDOM"));

        verify(assignmentRuleService, times(1)).getById(1L);
    }

    @Test
    void testCreate_Success() throws Exception {
        when(assignmentRuleService.save(any(AssignmentRule.class))).thenReturn(true);

        mockMvc.perform(
                post("/assignment-rules")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(rule)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(assignmentRuleService, times(1)).save(any(AssignmentRule.class));
    }

    @Test
    void testUpdate_Success() throws Exception {
        when(assignmentRuleService.updateById(any(AssignmentRule.class))).thenReturn(true);

        mockMvc.perform(
                put("/assignment-rules/{id}", 1L)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(rule)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(assignmentRuleService, times(1)).updateById(any(AssignmentRule.class));
    }

    @Test
    void testDelete_Success() throws Exception {
        when(assignmentRuleService.removeById(1L)).thenReturn(true);

        mockMvc.perform(delete("/assignment-rules/{id}", 1L))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(assignmentRuleService, times(1)).removeById(1L);
    }
}
