import { useTimezone, getTimezoneOptions, type TimezoneOption } from '@/i18n/timezone';
import { useFunction } from '@ts-max/hooks';
import { Select, type SelectProps } from 'antd';
import type { CSSProperties } from 'react';

interface TimezoneSelectProps extends SelectProps {
  showOffset?: boolean;
  style?: CSSProperties;
}

export function TimezoneSelect(props: TimezoneSelectProps) {
  const { showOffset = true, style, ...others } = props;
  const { timezone, setTimezone, options } = useTimezone();

  const formatOptionLabel: SelectProps['optionLabelProp'] = (option) => {
    const opt = option as TimezoneOption;
    return showOffset ? `${opt.label} (${opt.offset})` : opt.label;
  };

  const handleChange = useFunction(async (val: string) => {
    setTimezone(val);
    // 刷新页面以应用时区设置
    window.location.reload();
  });

  return (
    <Select
      value={timezone}
      onChange={handleChange}
      options={options}
      optionLabelProp="label"
      labelInValue
      style={{
        border: 'none',
        width: 200,
        ...style,
      }}
      optionRender={(option) => {
        const opt = option.value as TimezoneOption;
        return (
          <span>
            {opt.label}
            {showOffset && <span style={{ color: '#999', marginLeft: 8 }}>{opt.offset}</span>}
          </span>
        );
      }}
      {...others}
    />
  );
}
