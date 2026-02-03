# Web 功能迁移到 App 实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**目标：** 将云帆 CRM Web 端的所有功能迁移到 React Native App，实现代码复用。

**架构：** 创建 shared 共享模块，抽取 API、i18n、hooks、utils；App 端复用共享模块，只迁移 UI 层。

**技术栈：** React Native 0.83, @ant-design/react-native, axios, i18next, jotai

---

## 第一阶段：创建共享模块基础结构

### Task 1: 创建 frontend/shared 目录结构和 package.json

**Files:**
- Create: `frontend/shared/package.json`
- Create: `frontend/shared/tsconfig.json`
- Create: `frontend/shared/src/index.ts`

**Step 1: 创建 package.json**

```json
{
  "name": "@sales-spec/shared",
  "version": "1.0.0",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "private": true,
  "peerDependencies": {
    "axios": ">=1.0.0",
    "dayjs": ">=1.11.0",
    "i18next": ">=25.0.0",
    "react": ">=18.0.0"
  }
}
```

**Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "node",
    "declaration": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

**Step 3: 创建 src/index.ts**

```typescript
// 导出所有共享模块
export * from './api';
export * from './hooks';
export * from './utils';
export * from './types';
export * from './constants';
```

**Step 4: 提交**

```bash
git add frontend/shared/
git commit -m "feat(shared): create shared module structure"
```

---

### Task 2: 抽取 API 层到 shared

**Files:**
- Create: `frontend/shared/src/api/types.ts`
- Create: `frontend/shared/src/api/request.ts`
- Modify: `frontend/web/src/api/index.ts` (更新引用)

**Step 1: 创建 API 类型定义**

```typescript
// frontend/shared/src/api/types.ts

export interface ApiResponse<T = unknown> {
  code: string | number;
  msg?: string;
  message?: string;
  data?: T;
}

export interface PaginationParams {
  page?: number;
  size?: number;
}

export interface PaginationResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
}
```

**Step 2: 创建基础请求函数**

```typescript
// frontend/shared/src/api/request.ts

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiResponse } from './types';

const DEFAULT_TIMEOUT = 30000;

export interface RequestConfig extends AxiosRequestConfig {
  /** 是否显示成功提示 */
  successTip?: boolean | string;
  /** 是否显示错误提示 */
  errorTip?: boolean | string;
}

export interface RequestInstance {
  get<T = unknown>(url: string, config?: RequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: RequestConfig): Promise<T>;
}

function createRequest(baseURL: string): RequestInstance {
  const instance = axios.create({
    baseURL,
    timeout: DEFAULT_TIMEOUT,
  });

  // 请求拦截器
  instance.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? getToken() : '';
    if (token) {
      config.headers = config.headers || {};
      config.headers['auth-token'] = token;
    }
    return config;
  });

  // 响应拦截器
  instance.interceptors.response.use(
    (response: AxiosResponse<ApiResponse>) => {
      const { code, data, msg, message } = response.data;
      const msgText = msg ?? message;

      if (code === 200 || code === '000') {
        return data as T;
      }

      // 业务错误
      throw new Error(msgText || '请求失败');
    },
    (error: AxiosError) => {
      const msg = error.message || '网络错误';
      throw new Error(msg);
    }
  );

  return instance as RequestInstance;
}

// 获取 token 的函数，需要由使用者注入
let getToken: () => string = () => '';

export function configureSharedApi(options: { getToken: () => string }) {
  getToken = options.getToken;
}

export const createApi = createRequest;
```

**Step 3: 创建导出文件**

```typescript
// frontend/shared/src/api/index.ts

export * from './types';
export * from './request';
export type { RequestConfig, RequestInstance };
```

**Step 4: 更新 web 引用**

修改 `frontend/web/src/api/index.ts` 导入 shared 模块。

**Step 5: 提交**

```bash
git add frontend/shared/src/api/
git commit -m "feat(shared): extract API layer"
```

---

### Task 3: 抽取 i18n 语言包到 shared

**Files:**
- Create: `frontend/shared/src/i18n/locales/index.ts`
- Create: `frontend/shared/src/i18n/index.ts`
- Modify: `frontend/web/src/i18n/i18n.ts` (使用 shared)

**Step 1: 创建语言包结构**

```typescript
// frontend/shared/src/i18n/locales/index.ts

export const locales = {
  'zh-CN': {
    common: {
      save: '保存',
      cancel: '取消',
      confirm: '确认',
      delete: '删除',
      edit: '编辑',
      add: '新增',
      search: '搜索',
      reset: '重置',
      loading: '加载中...',
      noData: '暂无数据',
      success: '操作成功',
      error: '操作失败',
    },
    login: {
      username: '用户名',
      password: '密码',
      loginBtn: '登录',
    },
  },
  'en-US': {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      search: 'Search',
      reset: 'Reset',
      loading: 'Loading...',
      noData: 'No data',
      success: 'Success',
      error: 'Error',
    },
    login: {
      username: 'Username',
      password: 'Password',
      loginBtn: 'Login',
    },
  },
} as const;

export type LocaleKey = keyof typeof locales;
export type LocaleValue = typeof locales['zh-CN'];
```

**Step 2: 创建 i18n 索引**

```typescript
// frontend/shared/src/i18n/index.ts

export * from './locales';
export type { LocaleKey, LocaleValue };
```

**Step 3: 提交**

```bash
git add frontend/shared/src/i18n/
git commit -m "feat(shared): extract i18n locales"
```

---

### Task 4: 抽取 Utils 到 shared

**Files:**
- Create: `frontend/shared/src/utils/index.ts`
- Create: `frontend/shared/src/utils/tree.ts`

**Step 1: 创建工具函数**

```typescript
// frontend/shared/src/utils/tree.ts

export interface TreeNode<T = unknown> {
  id: number | string;
  parentId: number | string | null;
  children?: TreeNode<T>[];
  [key: string]: unknown;
}

export function buildTree<T extends TreeNode>(
  list: T[],
  options?: { idKey?: string; parentIdKey?: string; childrenKey?: string }
): T[] {
  const idKey = options?.idKey || 'id';
  const parentIdKey = options?.parentIdKey || 'parentId';
  const childrenKey = options?.childrenKey || 'children';

  const map = new Map<number | string, T>();
  const roots: T[] = [];

  list.forEach((item) => {
    map.set(item[idKey], { ...item, [childrenKey]: [] });
  });

  list.forEach((item) => {
    const node = map.get(item[idKey])!;
    const parentId = item[parentIdKey];

    if (parentId === null || parentId === undefined || parentId === '') {
      roots.push(node);
    } else {
      const parent = map.get(parentId);
      if (parent) {
        parent[childrenKey]!.push(node);
      }
    }
  });

  return roots;
}
```

**Step 2: 创建 utils 索引**

```typescript
// frontend/shared/src/utils/index.ts

export * from './tree';
```

**Step 3: 提交**

```bash
git add frontend/shared/src/utils/
git commit -m "feat(shared): extract utils"
```

---

### Task 5: 抽取 Constants 到 shared

**Files:**
- Create: `frontend/shared/src/constants/index.ts`

**Step 1: 创建常量定义**

```typescript
// frontend/shared/src/constants/index.ts

export const PAGE_SIZE = 10;
export const PAGE_SIZE_LARGE = 20;

export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  // ... 其他端点
} as const;

export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';
```

**Step 2: 提交**

```bash
git add frontend/shared/src/constants/
git commit -m "feat(shared): extract constants"
```

---

### Task 6: 抽取 Types 到 shared

**Files:**
- Create: `frontend/shared/src/types/index.ts`

**Step 1: 创建通用类型**

```typescript
// frontend/shared/src/types/index.ts

export interface LoginUser {
  id: number | string;
  name: string;
  deptId?: number;
  isManager?: boolean;
}

export interface CurrentUserForApi {
  userId: number;
  userName: string;
  deptId: number;
  isManager: boolean;
}

export interface BaseEntity {
  id: number | string;
  createdAt?: string;
  updatedAt?: string;
}
```

**Step 2: 提交**

```bash
git add frontend/shared/src/types/
git commit -m "feat(shared): extract types"
```

---

## 第二阶段：迁移登录页面

### Task 7: 创建 App 登录页面

**Files:**
- Create: `frontend/app/src/screens/login/index.tsx`
- Create: `frontend/app/src/screens/login/styles.ts`
- Modify: `frontend/app/src/navigation/index.tsx` (添加登录路由)

**Step 1: 创建登录页面组件**

```typescript
// frontend/app/src/screens/login/index.tsx

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSharedApi } from '@sales-spec/shared';
import styles from './styles';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { post } = useSharedApi();
      const data = await post('/auth/login', { username, password });
      // TODO: 保存 token 和用户信息
    } catch (err) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>云帆CRM</Text>

      <TextInput
        style={styles.input}
        placeholder="用户名"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="密码"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>登录</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
```

**Step 2: 创建样式文件**

```typescript
// frontend/app/src/screens/login/styles.ts

import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 48,
    color: '#1890ff',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  error: {
    color: '#ff4d4f',
    marginBottom: 16,
    fontSize: 14,
  },
  button: {
    height: 48,
    backgroundColor: '#1890ff',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

**Step 3: 集成到导航**

修改 `frontend/app/src/navigation/index.tsx` 添加登录路由。

**Step 4: 提交**

```bash
git add frontend/app/src/screens/login/
git commit -m "feat(app): create login screen"
```

---

## 第三阶段：迁移 CRM 模块

### Task 8: 迁移线索池页面

**Files:**
- Create: `frontend/app/src/screens/lead-pool/index.tsx`
- Create: `frontend/app/src/screens/lead-pool/components/LeadCard.tsx`
- Create: `frontend/app/src/screens/lead-pool/components/LeadDetailModal.tsx`

**Step 1: 创建线索池列表页面**

```typescript
// frontend/app/src/screens/lead-pool/index.tsx

import React, { useState, useCallback } from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import { useSharedApi } from '@sales-spec/shared';
import LeadCard from './components/LeadCard';
import LeadDetailModal from './components/LeadDetailModal';

interface Lead {
  id: number;
  name: string;
  phone?: string;
  company?: string;
  status: string;
}

export default function LeadPool() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const { get } = useSharedApi();

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const data = await get<Lead[]>('/lead/pool/list');
      setLeads(data || []);
    } catch (error) {
      console.error('获取线索列表失败:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLeads();
    setRefreshing(false);
  }, [fetchLeads]);

  const renderItem = ({ item }: { item: Lead }) => (
    <LeadCard lead={item} onPress={() => setSelectedLead(item)} />
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      <FlatList
        data={leads}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={fetchLeads}
        onEndReachedThreshold={0.1}
      />
      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
        />
      )}
    </View>
  );
}
```

**Step 2: 提交**

```bash
git add frontend/app/src/screens/lead-pool/
git commit -m "feat(app): create lead pool screen"
```

---

## 后续任务

### Task 9: 迁移个人线索页面
### Task 10: 迁移线索来源页面
### Task 11: 迁移线索分配规则页面
### Task 12: 迁移转化客户页面
### Task 13: 迁移待办任务页面
### Task 14: 迁移 AI 爬虫来源页面
### Task 15: 迁移用户管理页面

---

## 验证步骤

每个任务完成后执行：

```bash
# TypeScript 类型检查
cd frontend/app && npx tsc --noEmit

# 代码检查
yarn lint
```

---

**Plan complete and saved to `docs/plans/2026-02-03-web-to-app-migration-tasks.md`.**

**Two execution options:**

1. **Subagent-Driven (this session)** - 我 dispatch fresh subagent per task, review between tasks, fast iteration

2. **Parallel Session (separate)** - 打开新 session，使用 executing-plans，batch execution with checkpoints

**Which approach?**
