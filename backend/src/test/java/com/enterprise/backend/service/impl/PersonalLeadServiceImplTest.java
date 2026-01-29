package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.LeadStatusHistory;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 个人线索服务实现测试
 *
 * @author Enterprise
 */
@ExtendWith(MockitoExtension.class)
class PersonalLeadServiceImplTest {

    @Mock
    private LeadMapper leadMapper;

    @Mock
    private LeadStatusHistoryMapper leadStatusHistoryMapper;

    @InjectMocks
    private PersonalLeadServiceImpl personalLeadService;

    private Lead lead;

    @BeforeEach
    void setUp() throws Exception {
        // 设置 baseMapper
        Field baseMapperField = ServiceImpl.class.getDeclaredField("baseMapper");
        baseMapperField.setAccessible(true);
        baseMapperField.set(personalLeadService, leadMapper);

        lead = new Lead();
        lead.setId(1L);
        lead.setLeadNo("LEAD001");
        lead.setCustomerName("测试品牌");
        lead.setBrandCountry("CN");
        lead.setContactName("张三");
        lead.setContactPhone("13800138000");
        lead.setContactEmail("test@example.com");
        lead.setLeadSource("ONLINE_AD");
        lead.setOwnerId(1L);
        lead.setOwnerName("测试用户");
        lead.setDepartmentId(10L);
        lead.setLeadStatus("PENDING");
    }

    @Test
    void testCreatePersonalLead_MissingContactInfo_ThrowsException() {
        lead.setContactPhone(null);
        lead.setContactEmail(null);
        lead.setContactWechat(null);

        BusinessException ex = assertThrows(BusinessException.class, () ->
                personalLeadService.createPersonalLead(lead, 1L, "测试用户", 10L));
        assertEquals("至少填写一种联系方式", ex.getMessage());
    }

    @Test
    void testCreatePersonalLead_MissingLeadSource_ThrowsException() {
        lead.setLeadSource(null);

        BusinessException ex = assertThrows(BusinessException.class, () ->
                personalLeadService.createPersonalLead(lead, 1L, "测试用户", 10L));
        assertEquals("线索来源不能为空", ex.getMessage());
    }

    @Test
    void testHasPermission_OwnerMatch_ReturnsTrue() {
        when(leadMapper.selectById(1L)).thenReturn(lead);

        assertTrue(personalLeadService.hasPermission(1L, 1L, 10L, false));
    }

    @Test
    void testHasPermission_NotOwnerNotManager_ReturnsFalse() {
        when(leadMapper.selectById(1L)).thenReturn(lead);

        assertFalse(personalLeadService.hasPermission(1L, 99L, 10L, false));
    }

    @Test
    void testHasPermission_ManagerSameDept_ReturnsTrue() {
        when(leadMapper.selectById(1L)).thenReturn(lead);

        assertTrue(personalLeadService.hasPermission(1L, 2L, 10L, true));
    }

    @Test
    void testHasPermission_ManagerDifferentDept_ReturnsFalse() {
        when(leadMapper.selectById(1L)).thenReturn(lead);

        assertFalse(personalLeadService.hasPermission(1L, 2L, 99L, true));
    }

    @Test
    void testReleaseLeads_EmptyList_ThrowsException() {
        BusinessException ex = assertThrows(BusinessException.class, () ->
                personalLeadService.releaseLeads(Collections.emptyList(), 1L, 10L, false));
        assertEquals("请选择要释放的线索", ex.getMessage());
    }
}
