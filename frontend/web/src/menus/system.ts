export default [
  {
    code: 'PLATFORM',
    label: '平台管理',
    children: [
      {
        code: 'TENANT',
        label: '租户管理',
        path: '/platform/tenant',
        remark: '这个字段用于作为备注，用于描述菜单功能',
        children: [
          {
            code: 'TENANT_ADD',
            type: 'action',
            label: '添加租户',
            children: [
              {
                code: 'TENANT_ADD_API',
                type: 'api',
                label: '添加租户API',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    code: 'SYSTEM',
    label: '系统管理',
    children: [
      {
        code: 'ORGANIZATION',
        label: '组织管理',
        path: '/system/organization',
      },
      {
        code: 'USERS',
        label: '用户管理',
        path: '/system/users',
      },
      {
        code: 'LEAD_SOURCES',
        label: '线索来源管理',
        path: '/system/lead-sources',
      },
      {
        code: 'LEAD_POOL',
        label: '公海池管理',
        path: '/system/lead-pool',
      },
      {
        code: 'ASSIGNMENT_RULES',
        label: '自动分配规则',
        path: '/system/assignment-rules',
      },
      {
        code: 'TODOS',
        label: '待办管理',
        path: '/system/todos',
      },
      {
        code: 'PERSONAL_LEADS',
        label: '个人线索管理',
        path: '/system/personal-leads',
      },
      {
        code: 'AI_CRAWLER_SOURCES',
        label: 'AI爬虫来源配置',
        path: '/system/ai-crawler-sources',
      },
      {
        code: 'CONVERT_TO_CUSTOMER',
        label: '线索转客户',
        path: '/system/convert-to-customer',
      },
      {
        code: 'ROLES',
        label: '角色管理',
        path: '/system/roles',
      },
    ],
  },
];
