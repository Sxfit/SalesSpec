// / <reference types="nativewind/types" />

declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}

// For side-effect CSS imports (like global.css)
declare const css: (() => void) | undefined;
export default css;

declare module '*.scss' {
  const content: { [className: string]: string };
  export default content;
}

declare module '*.sass' {
  const content: { [className: string]: string };
  export default content;
}

declare module '*.less' {
  const content: { [className: string]: string };
  export default content;
}

// Handle CSS side-effect imports in React Native
declare module '*.css?inline' {
  const content: string;
  export default content;
}
