/**
 * 处理菜单树，设置 key，检查 code 是否重复
 * @param menus 菜单数组
 * @param filter 过滤函数，接收节点作为参数，返回 true 表示保留该节点，false 表示过滤掉
 * @returns 处理后的菜单
 */
export function processMenus(menus: any[], filter?: (node: any) => boolean) {
  const codeSet = new Set<string>();
  const duplicateCodes: string[] = [];

  function dfs(nodes: any[]): any[] {
    if (!Array.isArray(nodes)) return [];
    return nodes
      .map((node) => {
        const { code, path, label, title, children, type, ...rest } = node;

        // 如果提供了过滤函数，使用过滤函数决定是否保留节点
        if (filter && !filter(node)) {
          return null;
        }

        // 检查 code 重复
        if (code) {
          if (codeSet.has(code)) {
            duplicateCodes.push(code);
          } else {
            codeSet.add(code);
          }
        }

        const key = path ? path : code;
        const newNode: any = {
          ...rest,
          key,
          code,
          path,
          title: title || label,
          label,
        };

        // 如果原始节点有 type 字段，则保留它，默认menu
        newNode.type = type || 'menu';

        // 递归处理子节点
        if (children) {
          const processedChildren = dfs(children);
          if (processedChildren.length > 0) {
            newNode.children = processedChildren;
          }
        }
        return newNode;
      })
      .filter((node) => node !== null);
  }

  const result = dfs(menus);

  if (duplicateCodes.length > 0) {
    console.error(
      '[菜单处理] 发现重复的 code: ',
      Array.from(new Set(duplicateCodes)),
    );
  }

  return result;
}

/**
 * 收集菜单中已分配的 API code
 * @param selectedCodes
 * @param menus
 */
export function collectApiCodes(
  selectedCodes: string[],
  menus: any[],
): string[] {
  const apiCodes: string[] = [];

  function dfs(nodes: any[]) {
    if (!Array.isArray(nodes)) return;
    for (const node of nodes) {
      // 如果父节点 code 在 selectedCodes 内，则收集其所有 type 为 api 的子孙节点
      if (selectedCodes.includes(node.code)) {
        collectApiDescendants(node);
      } else if (node.children) {
        dfs(node.children);
      }
    }
  }

  function collectApiDescendants(node: any) {
    if (node.type === 'api') {
      apiCodes.push(node.code);
    }
    if (node.children) {
      for (const child of node.children) {
        collectApiDescendants(child);
      }
    }
  }

  dfs(menus);
  return [...new Set(apiCodes)];
}

/**
 * 收集给定 codes 的所有父级和祖先 codes
 * @param targetCodes 目标 codes 数组
 * @param menus 菜单数组
 * @returns 包含目标 codes 及其所有父级和祖先 codes 的去重数组
 */
export function collectAncestorCodes(
  targetCodes: string[],
  menus: any[],
): string[] {
  const resultCodes = new Set<string>(targetCodes);
  const targetSet = new Set(targetCodes);

  function dfs(nodes: any[], ancestors: string[]): void {
    if (!Array.isArray(nodes)) return;

    for (const node of nodes) {
      const currentPath = [...ancestors, node.code];

      // 如果当前节点的 code 在目标集合中，将所有祖先添加到结果集
      if (targetSet.has(node.code)) {
        ancestors.forEach((code) => resultCodes.add(code));
      }

      // 递归处理子节点
      if (node.children) {
        dfs(node.children, currentPath);
      }
    }
  }

  dfs(menus, []);
  return Array.from(resultCodes);
}
