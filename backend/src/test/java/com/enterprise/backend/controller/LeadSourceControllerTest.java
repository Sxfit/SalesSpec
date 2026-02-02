package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.util.JwtUtil;
import com.enterprise.backend.entity.LeadSource;
import com.enterprise.backend.service.LeadSourceService;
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
 * 线索来源控制器测试
 *
 * @author Enterprise
 */
@WebMvcTest(
    controllers = LeadSourceController.class,
    excludeAutoConfiguration = {
        org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
    })
class LeadSourceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private LeadSourceService leadSourceService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private LeadSource leadSource;

    @BeforeEach
    void setUp() {
        leadSource = new LeadSource();
        leadSource.setId(1L);
        leadSource.setSourceNameKey("lead.source.official_website");
        leadSource.setBusinessLine("CHANNEL");
        leadSource.setSourceType("内部");
        leadSource.setEnabled(1);
        leadSource.setExternalVisible(0);
    }

    @Test
    void testPage_Success() throws Exception {
        Page<LeadSource> page = new Page<>(1, 20);
        List<LeadSource> records = new ArrayList<>();
        records.add(leadSource);
        page.setRecords(records);
        page.setTotal(1);

        when(leadSourceService.page(any(Page.class), any(Wrapper.class))).thenReturn(page);

        mockMvc.perform(
                get("/lead-sources/page")
                    .param("current", "1")
                    .param("size", "20"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.records").isArray())
            .andExpect(jsonPath("$.data.total").value(1));

        verify(leadSourceService, times(1)).page(any(Page.class), any(Wrapper.class));
    }

    @Test
    void testGetById_Success() throws Exception {
        when(leadSourceService.getById(1L)).thenReturn(leadSource);

        mockMvc.perform(get("/lead-sources/{id}", 1L))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.sourceNameKey").value("lead.source.official_website"));

        verify(leadSourceService, times(1)).getById(1L);
    }

    @Test
    void testCreate_Success() throws Exception {
        doNothing().when(leadSourceService).createLeadSource(any(LeadSource.class));

        mockMvc.perform(
                post("/lead-sources")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(leadSource)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadSourceService, times(1)).createLeadSource(any(LeadSource.class));
    }

    @Test
    void testUpdate_Success() throws Exception {
        doNothing().when(leadSourceService).updateLeadSource(any(LeadSource.class));

        mockMvc.perform(
                put("/lead-sources/{id}", 1L)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(leadSource)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadSourceService, times(1)).updateLeadSource(any(LeadSource.class));
    }

    @Test
    void testDelete_Success() throws Exception {
        when(leadSourceService.removeById(1L)).thenReturn(true);

        mockMvc.perform(delete("/lead-sources/{id}", 1L))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadSourceService, times(1)).removeById(1L);
    }

    @Test
    void testChangeEnabled_Success() throws Exception {
        doNothing().when(leadSourceService).changeEnabledStatus(eq(1L), eq(true));

        mockMvc.perform(
                patch("/lead-sources/{id}/enabled", 1L)
                    .param("enabled", "true"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.code").value(200));

        verify(leadSourceService, times(1)).changeEnabledStatus(1L, true);
    }
}
