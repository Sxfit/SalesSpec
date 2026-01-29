package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.Todo;

/**
 * 待办服务接口
 *
 * @author Enterprise
 */
public interface TodoService extends IService<Todo> {

    /**
     * 创建待办
     *
     * @param todo 待办实体
     */
    void createTodo(Todo todo);

    /**
     * 更新待办
     *
     * @param todo 待办实体
     */
    void updateTodo(Todo todo);

    /**
     * 完成待办
     *
     * @param id           待办ID
     * @param cooperationIntent 合作意向
     * @param salesStage   销售阶段
     * @param visitDetails 访问详情
     */
    void completeTodo(Long id, String cooperationIntent, String salesStage, String visitDetails);

    /**
     * 删除待办
     *
     * @param id 待办ID
     */
    void deleteTodo(Long id);
}
