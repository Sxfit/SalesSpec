import { createEnum, createEnumByArray } from '@ts-max/enum';
import { useEffect, useState } from 'react';

export const jobEnum = createEnum({
  FRONT_END: [1, '前端', 'green'],
  BACK_END: [2, '后端'],
});

// const testType: typeof jobEnum.Type = 3;

export function useUserEnum() {
  const [data, setData] = useState([]);

  useEffect(() => {
    (async () => {
      // ajax 获取数据
      const data = [
        { id: 1, name: '张三' },
        { id: 2, name: '李四' },
      ];
      setData(data);
    })();
  }, []);

  return createEnumByArray(data, 'id', 'name');
}

// import { useRequest } from 'ahooks'; // 假设你用 ahooks 或 react-query
// import { getUserList } from './api';
//
// export const useUserEnum = () => {
//   const { data } = useRequest(() => getUserList());
//
//   // 动态创建
//   return createEnumByArray(data, 'id', 'name');
// };
