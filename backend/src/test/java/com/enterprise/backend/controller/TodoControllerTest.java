package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.util.JwtUtil;
import com.enterprise.backend.entity.Todo;
import com.enterprise.backend.service.TodoService;
import com.enterprise.backend.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 待办控制器测试
 *
 * @author Enterprise
 */
@WebMvcTest(controllers = TodoController.class, excludeAutoConfiguration = {
    org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
})
class TodoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TodoService todoService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private Todo todo;

    @BeforeEach
    void setUp() {
        todo = new Todo();
        todo.setId(1L);
        todo.setTodoNo("TODO123456");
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
        todo.setTodoStatus(0);
    }

    @Test
    void testCreateTodo_Success() throws Exception {
        // Given
        doNothing().when(todoService).createTodo(any(Todo.class));

        // When & Then
        mockMvc.perform(post("/todo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(todo)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        verify(todoService, times(1)).createTodo(any(Todo.class));
    }

    @Test
    void testGetTodoById_Success() throws Exception {
        // Given
        when(todoService.getById(1L)).thenReturn(todo);

        // When & Then
        mockMvc.perform(get("/todo/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.todoNo").value("TODO123456"));

        verify(todoService, times(1)).getById(1L);
    }

    @Test
    void testUpdateTodo_Success() throws Exception {
        // Given
        doNothing().when(todoService).updateTodo(any(Todo.class));

        // When & Then
        mockMvc.perform(put("/todo/{id}", 1L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(todo)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        verify(todoService, times(1)).updateTodo(any(Todo.class));
    }

    @Test
    void testCompleteTodo_Success() throws Exception {
        // Given
        doNothing().when(todoService).completeTodo(eq(1L), anyString(), anyString(), anyString());

        // When & Then
        mockMvc.perform(post("/todo/{id}/complete", 1L)
                        .param("cooperationIntent", "1")
                        .param("salesStage", "2")
                        .param("visitDetails", "访问详情测试"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        verify(todoService, times(1)).completeTodo(eq(1L), eq("1"), eq("2"), eq("访问详情测试"));
    }

    @Test
    void testDeleteTodo_Success() throws Exception {
        // Given
        doNothing().when(todoService).deleteTodo(1L);

        // When & Then
        mockMvc.perform(delete("/todo/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        verify(todoService, times(1)).deleteTodo(1L);
    }

    @Test
    void testPageQuery_Success() throws Exception {
        // Given
        Page<Todo> page = new Page<>(1, 20);
        List<Todo> todos = new ArrayList<>();
        todos.add(todo);
        page.setRecords(todos);
        page.setTotal(1);

        when(todoService.page(any(Page.class), any())).thenReturn(page);

        // When & Then
        mockMvc.perform(get("/todo/page")
                        .param("current", "1")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.records").isArray())
                .andExpect(jsonPath("$.data.total").value(1));

        verify(todoService, times(1)).page(any(Page.class), any());
    }

    @Test
    void testStatistics_Success() throws Exception {
        // Given
        Page<Todo> page = new Page<>(1, 20);
        when(todoService.page(any(Page.class), any())).thenReturn(page);
        when(todoService.count(any())).thenReturn(5L, 1L, 2L, 1L, 1L);

        // When & Then
        mockMvc.perform(get("/todo/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
}
