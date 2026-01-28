import { useAtom } from 'jotai';
import { memo, useCallback } from 'react';
import { Text, TouchableOpacity } from 'react-native';

interface BrandEcologyOption {
    label: string;
    value: string;
    selected: boolean;
}

interface BrandEcologyItemProps {
    option: import('jotai').Atom<BrandEcologyOption>;
}

function BrandEcologyItem({ option }: BrandEcologyItemProps) {
    const [ops, setOpsRaw] = useAtom(option);
    const opsTyped = ops as BrandEcologyOption;
    const setOps = setOpsRaw as (value: BrandEcologyOption | ((prev: BrandEcologyOption) => BrandEcologyOption)) => void;

    const handleToggle = useCallback(() => {
        setOps((prev: BrandEcologyOption) => ({ ...prev, selected: !prev.selected }));
    }, [setOps]);

    return (
        <TouchableOpacity
            key={opsTyped.value}
            className={`px-4 py-2.5 rounded-lg mb-2 mr-2 ${opsTyped.selected ? 'bg-primary' : 'bg-backgroundLight'}`}
            onPress={handleToggle}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={opsTyped.label}
            accessibilityState={{ selected: opsTyped.selected }}
        >
            <Text
                className={`text-sm ${opsTyped.selected ? 'text-white font-medium' : 'text-text'}`}
            >
                {opsTyped.label}
            </Text>
        </TouchableOpacity>
    );
}

export default memo(BrandEcologyItem);