package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.util.JwtUtil;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.FollowUpMapper;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import com.enterprise.backend.service.LeadService;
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
 * 公海池控制器测试
 *
 * @author Enterprise
 */
@WebMvcTest(
    controllers = LeadController.class,
    excludeAutoConfiguration = {
        org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
    })
class LeadControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private LeadService leadService;

    @MockBean
    private LeadStatusHistoryMapper leadStatusHistoryMapper;

    @MockBean
    private FollowUpMapper followUpMapper;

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
        lead.setContactName("张三");
        lead.setContactPhone("13800138000");
        lead.setContactEmail("test@example.com");
        lead.setLeadSource("官网");
        lead.setLeadStatus("NEW");
    }

    @Test
    void testPage_Success() throws Exception {
        Page<Lead> page = new Page<>(1, 20);
        List<Lead> records = new ArrayList<>();
        records.add(lead);
        page.setRecords(records);
        page.setTotal(1);

        when(leadService.page(any(Page.class), any())).thenReturn(page);

        mockMvc.perform(
                get("/lead-pool/page")
                    .param("current", "1")
                    .param("size", "20"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.records").isArray())
            .andExpect(jsonPath("$.data.total").value(1));

        verify(leadService, times(1)).page(any(Page.class), any());
    }

    @Test
    void testGetById_Success() throws Exception {
        when(leadService.getById(1L)).thenReturn(lead);

        mockMvc.perform(get("/lead-pool/{id}", 1L))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.leadNo").value("L001"))
            .andExpect(jsonPath("$.data.customerName").value("测试品牌"));

        verify(leadService, times(1)).getById(1L);
    }

    @Test
    void testCreate_Success() throws Exception {
        doNothing().when(leadService).createLead(any(Lead.class));

        mockMvc.perform(
                post("/lead-pool")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(lead)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadService, times(1)).createLead(any(Lead.class));
    }

    @Test
    void testUpdate_Success() throws Exception {
        doNothing().when(leadService).updateLead(any(Lead.class));

        mockMvc.perform(
                put("/lead-pool/{id}", 1L)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(lead)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadService, times(1)).updateLead(any(Lead.class));
    }

    @Test
    void testAssign_Success() throws Exception {
        when(leadService.assignLeads(anyList(), eq(10L), eq("李四"))).thenReturn(true);

        mockMvc.perform(
                post("/lead-pool/assign")
                    .param("ownerId", "10")
                    .param("ownerName", "李四")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("[1,2,3]"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadService, times(1)).assignLeads(anyList(), eq(10L), eq("李四"));
    }
}
