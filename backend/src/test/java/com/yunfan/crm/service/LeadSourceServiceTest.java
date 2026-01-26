package com.yunfan.crm.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.yunfan.crm.common.exception.BusinessException;
import com.yunfan.crm.dto.LeadSourceCreateRequest;
import com.yunfan.crm.dto.LeadSourceResponse;
import com.yunfan.crm.dto.LeadSourceUpdateRequest;
import com.yunfan.crm.entity.LeadSource;
import com.yunfan.crm.repository.LeadSourceRepository;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** 线索来源服务单元测试 */
@ExtendWith(MockitoExtension.class)
class LeadSourceServiceTest {

  @Mock private LeadSourceRepository repository;

  @InjectMocks private LeadSourceService service;

  private LeadSource entity;

  @BeforeEach
  void setUp() {
    entity = new LeadSource();
    entity.setId(1L);
    entity.setSourceName("官网");
    entity.setSourceType("自定义");
    entity.setBusinessLine("渠道");
    entity.setEnabled(true);
    entity.setExternallyVisible(false);
    entity.setDescription("官方网站");
    entity.setCreatedBy("system");
    entity.setCreatedAt(LocalDateTime.now());
  }

  @Test
  void create_Success() {
    // Arrange
    LeadSourceCreateRequest request = new LeadSourceCreateRequest();
    request.setSourceName("官网");
    request.setBusinessLine("渠道");
    request.setEnabled(true);

    when(repository.findBySourceNameAndDeletedFalse("官网")).thenReturn(Optional.empty());
    when(repository.save(any(LeadSource.class))).thenReturn(entity);

    // Act
    LeadSourceResponse response = service.create(request);

    // Assert
    assertNotNull(response);
    assertEquals("官网", response.getSourceName());
    assertEquals("渠道", response.getBusinessLine());
    assertTrue(response.getEnabled());

    verify(repository, times(1)).findBySourceNameAndDeletedFalse("官网");
    verify(repository, times(1)).save(any(LeadSource.class));
  }

  @Test
  void create_DuplicateName_ThrowsException() {
    // Arrange
    LeadSourceCreateRequest request = new LeadSourceCreateRequest();
    request.setSourceName("官网");
    request.setBusinessLine("渠道");

    when(repository.findBySourceNameAndDeletedFalse("官网")).thenReturn(Optional.of(entity));

    // Act & Assert
    BusinessException exception =
        assertThrows(BusinessException.class, () -> service.create(request));
    assertEquals("来源名称已存在", exception.getMessage());

    verify(repository, times(1)).findBySourceNameAndDeletedFalse("官网");
    verify(repository, never()).save(any(LeadSource.class));
  }

  @Test
  void update_Success() {
    // Arrange
    LeadSourceUpdateRequest request = new LeadSourceUpdateRequest();
    request.setSourceName("新官网");
    request.setBusinessLine("直营");
    request.setEnabled(false);

    when(repository.findById(1L)).thenReturn(Optional.of(entity));
    when(repository.findBySourceNameAndIdNotAndDeletedFalse("新官网", 1L))
        .thenReturn(Optional.empty());
    when(repository.save(any(LeadSource.class))).thenReturn(entity);

    // Act
    LeadSourceResponse response = service.update(1L, request);

    // Assert
    assertNotNull(response);
    verify(repository, times(1)).findById(1L);
    verify(repository, times(1)).save(any(LeadSource.class));
  }

  @Test
  void update_NotFound_ThrowsException() {
    // Arrange
    LeadSourceUpdateRequest request = new LeadSourceUpdateRequest();
    request.setSourceName("新官网");
    request.setBusinessLine("直营");

    when(repository.findById(1L)).thenReturn(Optional.empty());

    // Act & Assert
    BusinessException exception =
        assertThrows(BusinessException.class, () -> service.update(1L, request));
    assertEquals("线索来源不存在", exception.getMessage());

    verify(repository, times(1)).findById(1L);
    verify(repository, never()).save(any(LeadSource.class));
  }

  @Test
  void delete_Success() {
    // Arrange
    when(repository.findById(1L)).thenReturn(Optional.of(entity));
    doNothing().when(repository).delete(entity);

    // Act
    service.delete(1L);

    // Assert
    verify(repository, times(1)).findById(1L);
    verify(repository, times(1)).delete(entity);
  }

  @Test
  void getById_Success() {
    // Arrange
    when(repository.findById(1L)).thenReturn(Optional.of(entity));

    // Act
    LeadSourceResponse response = service.getById(1L);

    // Assert
    assertNotNull(response);
    assertEquals("官网", response.getSourceName());
    verify(repository, times(1)).findById(1L);
  }
}
