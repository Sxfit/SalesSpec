package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.entity.User;
import com.enterprise.backend.mapper.UserMapper;
import com.enterprise.backend.service.UserService;
import org.springframework.stereotype.Service;

/**
 * 用户服务实现
 *
 * @author Enterprise Team
 */
@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {
}
