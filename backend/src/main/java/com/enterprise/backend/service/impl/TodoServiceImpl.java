package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.FollowUp;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.Todo;
import com.enterprise.backend.mapper.FollowUpMapper;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.mapper.TodoMapper;
import com.enterprise.backend.service.TodoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * 待办服务实现
 *
 * @author Enterprise
 */
@Service
public class TodoServiceImpl extends ServiceImpl<TodoMapper, Todo> implements TodoService {

    private final LeadMapper leadMapper;
    private final FollowUpMapper followUpMapper;

    public TodoServiceImpl(LeadMapper leadMapper, FollowUpMapper followUpMapper) {
        this.leadMapper = leadMapper;
        this.followUpMapper = followUpMapper;
    }

    @Override
    public void createTodo(Todo todo) {
        // 校验结束时间必须晚于开始时间
        if (todo.getEndTime().isBefore(todo.getStartTime()) || todo.getEndTime().isEqual(todo.getStartTime())) {
            throw new BusinessException("结束时间必须晚于开始时间");
        }

        // 校验拜访形式必选
        if (todo.getVisitMethod() == null || todo.getVisitMethod().trim().isEmpty()) {
            throw new BusinessException("请选择拜访形式");
        }

        // 生成待办编号
        if (todo.getTodoNo() == null || todo.getTodoNo().trim().isEmpty()) {
            todo.setTodoNo("TODO" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }

        // 默认状态为未完成
        if (todo.getTodoStatus() == null) {
            todo.setTodoStatus(0);
        }

        // 如果关联了线索，自动填充品牌信息
        if (todo.getLeadId() != null) {
            Lead lead = leadMapper.selectById(todo.getLeadId());
            if (lead != null) {
                if (todo.getBrandName() == null) {
                    todo.setBrandName(lead.getCustomerName());
                }
                if (todo.getBrandCountry() == null) {
                    todo.setBrandCountry(lead.getBrandCountry());
                }
                if (todo.getContactName() == null) {
                    todo.setContactName(lead.getContactName());
                }
                if (todo.getContactPhone() == null) {
                    todo.setContactPhone(lead.getContactPhone());
                }
            }
        }

        boolean saved = this.save(todo);
        if (!saved) {
            throw new BusinessException("创建待办失败");
        }
    }

    @Override
    public void updateTodo(Todo todo) {
        if (todo.getId() == null) {
            throw new BusinessException("待办ID不能为空");
        }

        Todo existingTodo = this.getById(todo.getId());
        if (existingTodo == null) {
            throw new BusinessException("待办不存在");
        }

        // 已完成待办不允许修改基本信息（仅可修改访问详情）
        if (existingTodo.getTodoStatus() != null && existingTodo.getTodoStatus() == 1) {
            // 只允许修改访问详情
            if (todo.getVisitDetails() != null) {
                existingTodo.setVisitDetails(todo.getVisitDetails());
                this.updateById(existingTodo);
            } else {
                throw new BusinessException("待办已完成,不可修改基本信息");
            }
            return;
        }

        // 校验结束时间必须晚于开始时间
        if (todo.getEndTime() != null && todo.getStartTime() != null) {
            if (todo.getEndTime().isBefore(todo.getStartTime()) || todo.getEndTime().isEqual(todo.getStartTime())) {
                throw new BusinessException("结束时间必须晚于开始时间");
            }
        }

        boolean updated = this.updateById(todo);
        if (!updated) {
            throw new BusinessException("更新待办失败");
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeTodo(Long id, String cooperationIntent, String salesStage, String visitDetails) {
        Todo todo = this.getById(id);
        if (todo == null) {
            throw new BusinessException("待办不存在");
        }

        if (todo.getTodoStatus() != null && todo.getTodoStatus() == 1) {
            throw new BusinessException("待办已完成,状态不可逆流");
        }

        // 更新待办状态为已完成
        todo.setTodoStatus(1);
        todo.setCooperationIntent(cooperationIntent);
        todo.setSalesStage(salesStage);
        todo.setVisitDetails(visitDetails);
        todo.setVisitTime(LocalDateTime.now());

        // 如果关联了线索，生成跟进记录并更新线索状态
        if (todo.getLeadId() != null) {
            // 生成跟进记录
            FollowUp followUp = new FollowUp();
            followUp.setFollowNo("FU" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            followUp.setLeadId(todo.getLeadId());
            followUp.setFollowType(todo.getVisitMethod());
            followUp.setFollowContent("From To-Do: " + todo.getTodoContent());
            followUp.setFollowResult(visitDetails);
            followUp.setFollowDate(todo.getVisitTime());
            followUp.setFollowerId(todo.getBelongEmployeeId());
            followUp.setFollowerName(todo.getBelongEmployeeName());
            followUpMapper.insert(followUp);

            // 更新待办的跟进记录ID
            todo.setTodoFollowRecordId(followUp.getId());

            // 更新线索状态为跟进中
            Lead lead = leadMapper.selectById(todo.getLeadId());
            if (lead != null) {
                lead.setLeadStatus("FOLLOWING");
                lead.setLastFollowTime(todo.getVisitTime());
                leadMapper.updateById(lead);
            }
        }

        this.updateById(todo);
    }

    @Override
    public void deleteTodo(Long id) {
        Todo todo = this.getById(id);
        if (todo == null) {
            throw new BusinessException("待办不存在");
        }

        // 已完成的待办不允许删除
        if (todo.getTodoStatus() != null && todo.getTodoStatus() == 1) {
            throw new BusinessException("已完成的待办不能删除");
        }

        boolean deleted = this.removeById(id);
        if (!deleted) {
            throw new BusinessException("删除待办失败");
        }
    }
}
