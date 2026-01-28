// 合并所有翻译文件，包含子目录

const locales = import.meta.glob('./**/*.json', {
  eager: true,
  import: 'default',
});

export default Object.values(locales).reduce(
  (prev: Record<string, string>, items: Record<string, string>) => {
    return {
      ...prev,
      ...items,
    };
  },
  {},
);
