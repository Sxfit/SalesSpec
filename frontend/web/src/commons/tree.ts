type Key = string | number | bigint;

export type TreeNode<T extends object> = T & {
  key: Key;
  children?: TreeNode<T>[];
};

export interface ArrayToTreeOptions<T> {
  /** 节点的唯一标识字段 */
  keyField?: keyof T;
  /** 节点的父节点标识字段 */
  parentKeyField?: keyof T;
  /** 根节点的父节点标识值 */
  rootParentValue?: T[keyof T] | null;
  /** 数据转换函数 */
  transform?: (item: T) => T;
}

/**
 * 将扁平数组转换为树形结构
 * @param array 扁平数组
 * @param options 配置项
 * @returns 树形结构数组
 */
export function arrayToTree<T extends object>(
  array: T[],
  options?: ArrayToTreeOptions<T>,
): TreeNode<T>[] {
  const {
    keyField = 'key',
    parentKeyField = 'parentKey',
    rootParentValue = null,
    transform,
  } = options || {};

  const map = new Map<T[keyof T], TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  // 先将所有节点放入 map
  for (const item of array) {
    const transformed = transform ? transform(item) : item;
    const key = transformed[keyField as keyof T];
    map.set(key, { ...transformed, key: key as Key, children: [] });
  }

  // 构建树形结构
  for (const item of array) {
    const node = map.get(item[keyField as keyof T])!;
    const parentKey = item[parentKeyField as keyof T];

    if (
      parentKey === rootParentValue ||
      parentKey === undefined ||
      parentKey === null
    ) {
      roots.push(node);
    } else {
      const parent = map.get(parentKey);
      if (parent) {
        parent.children!.push(node);
      } else {
        // 父节点不存在时，作为根节点处理
        roots.push(node);
      }
    }
  }

  // 清理空的 children 数组
  for (const node of map.values()) {
    if (node.children && node.children.length === 0) {
      delete node.children;
    }
  }

  return roots;
}

/**
 * 将树形结构转换为扁平数组
 * @param tree 树形结构
 * @returns 扁平数组
 */
export function treeToArray<T extends object>(tree: TreeNode<T>[]): T[] {
  const result: T[] = [];

  function traverse(nodes: TreeNode<T>[]) {
    for (const node of nodes) {
      const { children, ...rest } = node;
      result.push(rest as T);
      if (children && children.length > 0) {
        traverse(children);
      }
    }
  }

  traverse(tree);
  return result;
}

/**
 * 在树中查找节点
 * @param tree 树形结构
 * @param predicate 匹配条件
 * @returns 匹配的节点或 undefined
 */
export function findInTree<T extends object>(
  tree: TreeNode<T>[],
  predicate: (node: TreeNode<T>) => boolean,
): TreeNode<T> | undefined {
  for (const node of tree) {
    if (predicate(node)) {
      return node;
    }
    if (node.children && node.children.length > 0) {
      const found = findInTree(node.children, predicate);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
}

/**
 * 过滤树节点
 * @param tree 树形结构
 * @param predicate 过滤条件
 * @returns 过滤后的树
 */
export function filterTree<T extends object>(
  tree: TreeNode<T>[],
  predicate: (node: TreeNode<T>) => boolean,
): TreeNode<T>[] {
  const result: TreeNode<T>[] = [];

  for (const node of tree) {
    if (predicate(node)) {
      const newNode: TreeNode<T> = { ...node };
      if (node.children && node.children.length > 0) {
        newNode.children = filterTree(node.children, predicate);
        if (newNode.children.length === 0) {
          delete newNode.children;
        }
      }
      result.push(newNode);
    } else if (node.children && node.children.length > 0) {
      // 即使当前节点不匹配，也检查子节点
      const filteredChildren = filterTree(node.children, predicate);
      if (filteredChildren.length > 0) {
        result.push({ ...node, children: filteredChildren });
      }
    }
  }

  return result;
}

/**
 * 遍历树的所有节点，返回一个新树，不会修改原数据
 * @param tree 树形结构
 * @param callback 回调函数，接收节点副本并返回处理后的节点
 * @param depth 当前深度（内部使用）
 * @param parent 父节点（内部使用）
 */
export function traverseTree<T extends object>(
  tree: TreeNode<T>[],
  callback: (
    node: TreeNode<T>,
    depth: number,
    parent?: TreeNode<T>,
  ) => TreeNode<T>,
  depth = 0,
  parent?: TreeNode<T>,
): TreeNode<T>[] {
  return tree.map((node) => {
    // 创建节点副本，不包含 children
    const { children, ...rest } = node;
    let newNode: TreeNode<T> = { ...rest } as TreeNode<T>;

    // 调用 callback 处理节点
    newNode = callback(newNode, depth, parent);

    // 递归处理子节点
    if (children && children.length > 0) {
      newNode.children = traverseTree(children, callback, depth + 1, newNode);
    }

    return newNode;
  });
}

/**
 * 获取节点的所有祖先节点
 * @param tree 树形结构
 * @param predicate 匹配目标节点的条件
 * @returns 祖先节点数组（从根到父）
 */
export function getAncestors<T extends object>(
  tree: TreeNode<T>[],
  predicate: (node: TreeNode<T>) => boolean,
): TreeNode<T>[] {
  const path: TreeNode<T>[] = [];

  function find(nodes: TreeNode<T>[]): boolean {
    for (const node of nodes) {
      if (predicate(node)) {
        return true;
      }
      if (node.children && node.children.length > 0) {
        path.push(node);
        if (find(node.children)) {
          return true;
        }
        path.pop();
      }
    }
    return false;
  }

  find(tree);
  return path;
}

/**
 * 获取节点的所有父节点 key
 * @param tree 树形结构
 * @param key 目标节点的 key
 * @returns 父节点 key 数组
 */
export function getParentKeys(tree: TreeNode<any>[], key: Key): Key[] {
  return getAncestors(tree, (item) => item.key === key).map((item) => item.key);
}

/**
 * 获取节点的父节点 key
 * @param tree 树形结构
 * @param key 目标节点的 key
 * @returns 父节点 key
 */
export function getParentKey(tree: TreeNode<any>[], key: Key): Key | undefined {
  let parentKey: Key | undefined;
  for (let i = 0; i < tree.length; i++) {
    const node = tree[i];
    if (node.children) {
      if (node.children.some((item: any) => item.key === key)) {
        parentKey = node.key;
      } else if (getParentKey(node.children, key)) {
        parentKey = getParentKey(node.children, key);
      }
    }
  }
  return parentKey!;
}

/**
 * 查找下一个合适节点（删除当前节点后要选中的节点）
 * 优先级：下一个兄弟节点 → 上一个兄弟节点 → 父节点
 * @param key 当前节点的 key（要删除的节点）
 * @param treeData 树形数据
 * @returns 下一个节点的 key，如果没有则返回 undefined
 */
export function findNextNodeKey<T extends object>(
  treeData: TreeNode<T>[],
  key?: Key,
): Key | undefined {
  // 内部递归函数：返回 { node, parent, siblings }
  function findNode(
    nodes: TreeNode<T>[],
    parent?: TreeNode<T>,
  ):
    | {
        node: TreeNode<T>;
        parent?: TreeNode<T>;
        siblings?: TreeNode<T>[];
      }
    | undefined {
    for (const node of nodes) {
      if (node.key === key) {
        return { node, parent, siblings: nodes };
      }
      if (node.children?.length) {
        const found = findNode(node.children, node);
        if (found) return found;
      }
    }
    return undefined;
  }

  const result = findNode(treeData);
  if (!result) return undefined;

  const { parent, siblings = [] } = result;
  const index = siblings.findIndex((n) => n.key === key);

  // 优先下一个兄弟节点
  if (index >= 0 && index < siblings.length - 1) {
    return siblings[index + 1].key;
  }

  // 没有下一个，则取上一个兄弟节点
  if (index > 0) {
    return siblings[index - 1].key;
  }

  // 没有兄弟，则取父节点
  if (parent) {
    return parent.key;
  }

  // 根节点情况
  return undefined;
}
