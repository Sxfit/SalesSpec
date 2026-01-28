import {
  IconButton,
  type IconButtonProps,
} from '@/components/icon-button/icon-button';
import {
  CloseCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  ExportOutlined,
  HighlightOutlined,
  ImportOutlined,
  PlusOutlined,
  RetweetOutlined,
  SaveOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { confirm, FileUploadSingle } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { type ReactNode } from 'react';

export function AddButton(props: IconButtonProps) {
  const { children = '添加', ...others } = props;
  return (
    <IconButton
      type="primary"
      icon={<PlusOutlined />}
      children={children}
      {...others}
    />
  );
}

export type DeleteButtonProps = IconButtonProps & {
  confirmTitle?: ReactNode;
  confirmContent?: ReactNode;
};

export function DeleteButton(props: DeleteButtonProps) {
  const {
    children = '删除',
    confirmTitle = '确定要删除吗？',
    confirmContent = '此操作将删除数据，请谨慎操作。',
    onClick,
    ...others
  } = props;

  const handleDelete = useFunction(async (e) => {
    await confirm({
      title: confirmTitle,
      content: confirmContent,
      onOk: () => onClick?.(e),
    });
  });
  return (
    <IconButton
      danger
      icon={<DeleteOutlined />}
      children={children}
      onClick={handleDelete}
      {...others}
    />
  );
}

export type ImportButtonProps = IconButtonProps & {
  onUpload: any;
  accept?: string;
  limitSize?: string | number;
};

export function ImportButton(props: ImportButtonProps) {
  const { children = '导入', onUpload, accept, limitSize, ...others } = props;
  return (
    <div style={{ fontSize: 0 }}>
      <FileUploadSingle
        onUpload={onUpload}
        accept={accept}
        limitSize={limitSize}
        onError={() => {}}
      >
        <IconButton
          type="primary"
          ghost
          icon={<ImportOutlined />}
          children={children}
          {...others}
        />
      </FileUploadSingle>
    </div>
  );
}

export function ExportButton(props: IconButtonProps) {
  const { children = '导出', ...others } = props;
  return (
    <IconButton icon={<ExportOutlined />} children={children} {...others} />
  );
}

export function SearchButton(props: IconButtonProps) {
  const { children = '查询', ...others } = props;
  return (
    <IconButton
      type="primary"
      htmlType="submit"
      icon={<SearchOutlined />}
      children={children}
      {...others}
    />
  );
}

export function ResetButton(props: IconButtonProps) {
  const { children = '重置', ...others } = props;
  return (
    <IconButton
      htmlType="reset"
      icon={<RetweetOutlined />}
      children={children}
      {...others}
    />
  );
}

export function SaveButton(props: IconButtonProps) {
  const { children = '保存', ...others } = props;
  return (
    <IconButton
      type="primary"
      htmlType="submit"
      icon={<SaveOutlined />}
      children={children}
      {...others}
    />
  );
}

export function CancelButton(props: IconButtonProps) {
  const { children = '取消', ...others } = props;
  return (
    <IconButton
      icon={<CloseCircleOutlined />}
      children={children}
      {...others}
    />
  );
}

export function CopyButton(props: IconButtonProps) {
  const { children = '复制', ...others } = props;
  return (
    <IconButton
      type="primary"
      ghost
      icon={<CopyOutlined />}
      children={children}
      {...others}
    />
  );
}
export function PasteButton(props: IconButtonProps) {
  const { children = '粘贴', ...others } = props;
  return (
    <IconButton icon={<HighlightOutlined />} children={children} {...others} />
  );
}
