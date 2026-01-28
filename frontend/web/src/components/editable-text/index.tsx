import { EditOutlined } from '@ant-design/icons';
import { useFunction } from '@ts-max/hooks';
import { Input, Tooltip } from 'antd';
import { type KeyboardEvent, useState } from 'react';

interface EditableTextProps {
  value?: string | null;
  placeholder?: string;
  tooltip?: string;
  inputWidth?: number | string;
  loading?: boolean;
  onSave?: (value: string) => Promise<void> | void;
}

export function EditableText(props: EditableTextProps) {
  const {
    value,
    placeholder = '-',
    tooltip = '编辑',
    inputWidth = 200,
    loading = false,
    onSave,
  } = props;

  const [editing, setEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleEdit = useFunction(() => {
    setInputValue(value || '');
    setEditing(true);
  });

  const handleBlur = useFunction(async () => {
    if (inputValue !== value) {
      await onSave?.(inputValue);
    }
    setEditing(false);
  });

  const handleKeyDown = useFunction(
    async (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        await handleBlur();
      } else if (e.key === 'Escape') {
        setEditing(false);
      }
    },
  );

  if (editing) {
    return (
      <Input
        size="small"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        autoFocus
        style={{ width: inputWidth }}
        disabled={loading}
      />
    );
  }

  return (
    <span>
      {value || placeholder}
      <Tooltip title={tooltip}>
        <EditOutlined
          style={{ marginLeft: 8, cursor: 'pointer', color: '#1890ff' }}
          onClick={handleEdit}
        />
      </Tooltip>
    </span>
  );
}
