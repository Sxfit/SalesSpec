package com.enterprise.backend.service.impl;

import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.FollowUp;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.Todo;
import com.enterprise.backend.mapper.FollowUpMapper;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.mapper.TodoMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;

/**
 * 待办服务实现测试
 *
 * @author Enterprise
 */
@ExtendWith(MockitoExtension.class)
class TodoServiceImplTest {

    @Mock
    private TodoMapper todoMapper;

    @Mock
    private LeadMapper leadMapper;

    @Mock
    private FollowUpMapper followUpMapper;

    @InjectMocks
    private TodoServiceImpl todoService;

    private Todo todo;
    private Lead lead;

    @BeforeEach
    void setUp() throws Exception {
        // 设置 baseMapper
        Field baseMapperField = ServiceImpl.class.getDeclaredField("baseMapper");
        baseMapperField.setAccessible(true);
        baseMapperField.set(todoService, todoMapper);

        todo = new Todo();
        todo.setTodoNo("TODO" + System.currentTimeMillis());
        todo.setTodoContent("测试待办内容");
        todo.setBrandName("测试品牌");
        todo.setBrandCountry("CN");
        todo.setContactName("张三");
        todo.setContactPhone("13800138000");
        todo.setStartTime(LocalDateTime.now().plusHours(1));
        todo.setEndTime(LocalDateTime.now().plusHours(2));
        todo.setVisitMethod("1");
        todo.setBelongEmployeeId(1L);
        todo.setBelongEmployeeName("测试用户");

        lead = new Lead();
        lead.setId(1L);
        lead.setCustomerName("测试品牌");
        lead.setBrandCountry("CN");
        lead.setContactName("张三");
        lead.setContactPhone("13800138000");
    }

    @Test
    void testCreateTodo_Success() {
        // Given
        when(todoMapper.insert(any(Todo.class))).thenAnswer(invocation -> {
            Todo t = invocation.getArgument(0);
            t.setId(1L);
            return 1;
        });

        // When
        assertDoesNotThrow(() -> todoService.createTodo(todo));

        // Then
        verify(todoMapper, times(1)).insert(any(Todo.class));
        assertNotNull(todo.getTodoNo());
        assertEquals(0, todo.getTodoStatus());
    }

    @Test
    void testCreateTodo_EndTimeBeforeStartTime_ThrowsException() {
        // Given
        todo.setStartTime(LocalDateTime.now().plusHours(2));
        todo.setEndTime(LocalDateTime.now().plusHours(1));

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            todoService.createTodo(todo);
        });
        assertEquals("结束时间必须晚于开始时间", exception.getMessage());
        verify(todoMapper, never()).insert(any(Todo.class));
    }

    @Test
    void testCreateTodo_EndTimeEqualsStartTime_ThrowsException() {
        // Given
        LocalDateTime time = LocalDateTime.now().plusHours(1);
        todo.setStartTime(time);
        todo.setEndTime(time);

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            todoService.createTodo(todo);
        });
        assertEquals("结束时间必须晚于开始时间", exception.getMessage());
        verify(todoMapper, never()).insert(any(Todo.class));
    }

    @Test
    void testCreateTodo_NoVisitMethod_ThrowsException() {
        // Given
        todo.setVisitMethod(null);

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            todoService.createTodo(todo);
        });
        assertEquals("请选择拜访形式", exception.getMessage());
        verify(todoMapper, never()).insert(any(Todo.class));
    }

    @Test
    void testCreateTodo_WithLeadId_AutoFillBrandInfo() {
        // Given
        todo.setLeadId(1L);
        when(leadMapper.selectById(1L)).thenReturn(lead);
        when(todoMapper.insert(any(Todo.class))).thenAnswer(invocation -> {
            Todo t = invocation.getArgument(0);
            t.setId(1L);
            return 1;
        });

        // When
        todoService.createTodo(todo);

        // Then
        verify(leadMapper, times(1)).selectById(1L);
        verify(todoMapper, times(1)).insert(any(Todo.class));
    }

    @Test
    void testUpdateTodo_Success() {
        // Given
        todo.setId(1L);
        when(todoMapper.selectById(1L)).thenReturn(todo);
        when(todoMapper.updateById(any(Todo.class))).thenReturn(1);

        // When
        assertDoesNotThrow(() -> todoService.updateTodo(todo));

        // Then
        verify(todoMapper, times(1)).updateById(any(Todo.class));
    }

    @Test
    void testUpdateTodo_CompletedTodo_OnlyAllowUpdateVisitDetails() {
        // Given
        todo.setId(1L);
        todo.setTodoStatus(1);
        Todo existingTodo = new Todo();
        existingTodo.setId(1L);
        existingTodo.setTodoStatus(1);
        existingTodo.setVisitDetails("原始访问详情");

        when(todoMapper.selectById(1L)).thenReturn(existingTodo);
        when(todoMapper.updateById(any(Todo.class))).thenReturn(1);

        // When - 只更新访问详情
        todo.setVisitDetails("更新后的访问详情");
        assertDoesNotThrow(() -> todoService.updateTodo(todo));

        // Then
        verify(todoMapper, times(1)).updateById(any(Todo.class));
    }

    @Test
    void testUpdateTodo_CompletedTodo_UpdateOtherFields_ThrowsException() {
        // Given
        todo.setId(1L);
        Todo existingTodo = new Todo();
        existingTodo.setId(1L);
        existingTodo.setTodoStatus(1);

        when(todoMapper.selectById(1L)).thenReturn(existingTodo);

        // When - 尝试更新其他字段
        todo.setTodoContent("新内容");
        todo.setVisitDetails(null);

        // Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            todoService.updateTodo(todo);
        });
        assertEquals("待办已完成,不可修改基本信息", exception.getMessage());
    }

    @Test
    void testCompleteTodo_Success() {
        // Given
        todo.setId(1L);
        todo.setLeadId(1L);
        when(todoMapper.selectById(1L)).thenReturn(todo);
        when(leadMapper.selectById(1L)).thenReturn(lead);
        when(followUpMapper.insert(any(FollowUp.class))).thenAnswer(invocation -> {
            FollowUp fu = invocation.getArgument(0);
            fu.setId(100L);
            return 1;
        });
        when(todoMapper.updateById(any(Todo.class))).thenReturn(1);
        when(leadMapper.updateById(any(Lead.class))).thenReturn(1);

        // When
        todoService.completeTodo(1L, "1", "2", "访问详情测试");

        // Then
        verify(followUpMapper, times(1)).insert(any(FollowUp.class));
        verify(todoMapper, times(1)).updateById(any(Todo.class));
        verify(leadMapper, times(1)).updateById(any(Lead.class));
        assertEquals(1, todo.getTodoStatus());
        assertNotNull(todo.getVisitTime());
    }

    @Test
    void testCompleteTodo_AlreadyCompleted_ThrowsException() {
        // Given
        todo.setId(1L);
        todo.setTodoStatus(1);
        when(todoMapper.selectById(1L)).thenReturn(todo);

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            todoService.completeTodo(1L, "1", "2", "访问详情");
        });
        assertEquals("待办已完成,状态不可逆流", exception.getMessage());
        verify(followUpMapper, never()).insert(any(FollowUp.class));
    }

    @Test
    void testDeleteTodo_Success() {
        // Given: removeById 会走 MyBatis-Plus 内部逻辑（需 TableInfo），单测中会 NPE，故用 spy 桩掉 removeById
        todo.setId(1L);
        todo.setTodoStatus(0);
        when(todoMapper.selectById(1L)).thenReturn(todo);
        TodoServiceImpl spy = spy(todoService);
        doReturn(true).when(spy).removeById(1L);

        // When
        assertDoesNotThrow(() -> spy.deleteTodo(1L));

        // Then
        verify(todoMapper, times(1)).selectById(1L);
        verify(spy, times(1)).removeById(1L);
    }

    @Test
    void testDeleteTodo_CompletedTodo_ThrowsException() {
        // Given
        todo.setId(1L);
        todo.setTodoStatus(1);
        when(todoMapper.selectById(1L)).thenReturn(todo);

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            todoService.deleteTodo(1L);
        });
        assertEquals("已完成的待办不能删除", exception.getMessage());
        verify(todoMapper, never()).deleteById(any());
    }
}
