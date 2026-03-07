'use client';

import { cn } from '@kit/ui/utils';

interface VisualSelectorBaseProps {
    options: Array<{
        value: string;
        label: string;
    }>;
    className?: string;
}

interface SingleSelectProps extends VisualSelectorBaseProps {
    multiple?: false;
    value: string;
    values?: never;
    onChange: (value: string) => void;
    onChangeMultiple?: never;
}

interface MultiSelectProps extends VisualSelectorBaseProps {
    multiple: true;
    value?: never;
    values: string[];
    onChange?: never;
    onChangeMultiple: (values: string[]) => void;
}

type VisualSelectorProps = SingleSelectProps | MultiSelectProps;

export function VisualSelector(props: VisualSelectorProps) {
    const { options, className, multiple } = props;

    const handleClick = (optionValue: string) => {
        if (multiple) {
            const currentValues = props.values;
            const isSelected = currentValues.includes(optionValue);
            const newValues = isSelected
                ? currentValues.filter((v) => v !== optionValue)
                : [...currentValues, optionValue];
            // Ensure at least one is selected
            if (newValues.length > 0) {
                props.onChangeMultiple(newValues);
            }
        } else {
            props.onChange(optionValue);
        }
    };

    const isSelected = (optionValue: string) => {
        if (multiple) {
            return props.values.includes(optionValue);
        }
        return props.value === optionValue;
    };

    return (
        <div className={cn('visual-selector-grid', className)}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    className={cn(
                        'visual-selector-item',
                        isSelected(option.value) && 'selected'
                    )}
                    onClick={() => handleClick(option.value)}
                    aria-pressed={isSelected(option.value)}
                >
                    <span className="visual-selector-label">{option.label}</span>
                </button>
            ))}
        </div>
    );
}
