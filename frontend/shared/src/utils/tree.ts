// 树形结构工具函数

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
  const idKey = (options?.idKey || 'id') as keyof T;
  const parentIdKey = (options?.parentIdKey || 'parentId') as keyof T;
  const childrenKey = (options?.childrenKey || 'children') as keyof T;

  const map = new Map<string | number, T>();
  const roots: T[] = [];

  list.forEach((item) => {
    map.set(item[idKey] as string | number, { ...item, [childrenKey]: [] } as T);
  });

  list.forEach((item) => {
    const node = map.get(item[idKey] as string | number)!;
    const parentId = item[parentIdKey];

    if (parentId === null || parentId === undefined || parentId === '') {
      roots.push(node);
    } else {
      const parent = map.get(parentId as string | number);
      if (parent) {
        (parent[childrenKey] as T[]).push(node);
      }
    }
  });

  return roots;
}
