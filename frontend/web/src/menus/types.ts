export interface Menu {
  key: string;
  code: string;
  path?: string;
  title?: string;
  label?: string;
  type?: 'menu' | 'action' | 'api';
  children?: Menu[];
}
