"use client";

import { FieldError, Label, ListBox, Select as HeroSelect } from "@heroui/react";
import type { Ref } from "react";

interface SelectOption<T extends string> {
    value: T;
    label: string;
    disabled?: boolean;
}

interface SelectProps<T extends string> {
    label: string;
    options: readonly SelectOption<T>[];
    value: T | "";
    onChange: (value: T) => void;
    onBlur?: () => void;
    name?: string;
    id?: string;
    disabled?: boolean;
    error?: string;
    hideLabel?: boolean;
    placeholder?: string;
    className?: string;
    triggerRef?: Ref<HTMLButtonElement>;
}

export default function Select<T extends string>({
    label, options, value, onChange, onBlur, name, id, disabled, error,
    hideLabel, placeholder, className = "", triggerRef,
}: SelectProps<T>) {
    return (
        <HeroSelect id={id} name={name} value={value || null} isDisabled={disabled} isInvalid={!!error}
            validationBehavior="aria" fullWidth className={`admin-select ${className}`} placeholder={placeholder}
            disabledKeys={options.filter(option => option.disabled).map(option => option.value)}
            onChange={key => {
                const option = options.find(option => option.value === key);
                if (option) onChange(option.value);
            }}>
            <Label className={hideLabel ? "sr-only" : "admin-field__label"}>{label}</Label>
            <HeroSelect.Trigger ref={triggerRef} onBlur={onBlur}>
                <HeroSelect.Value />
                <HeroSelect.Indicator />
            </HeroSelect.Trigger>
            <HeroSelect.Popover className="admin-select-popover">
                <ListBox>
                    {options.map(option => <ListBox.Item key={option.value} id={option.value} textValue={option.label}>
                        {option.label}<ListBox.ItemIndicator />
                    </ListBox.Item>)}
                </ListBox>
            </HeroSelect.Popover>
            {error && <FieldError><span role="alert">{error}</span></FieldError>}
        </HeroSelect>
    );
}
