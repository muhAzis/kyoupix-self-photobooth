import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import Icon from "../../Icon"
import { cn } from "cn"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

type T_FilterSearch = {
  name: string;
  placeholder?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

export const FilterSearch = ({ name, placeholder, defaultValue, onChange, className }: T_FilterSearch) => {
  return (
    <InputGroup className={cn("h-12 w-sm px-1 gap-2 bg-card shadow rounded-full", className)}>
      <InputGroupAddon className="w-fit! h-fit!" align="inline-start">
        <Icon
          icon="LuSearch"
          size={24}
        />
      </InputGroupAddon>
      <InputGroupInput
        id={name}
        className={cn("font-mono")}
        placeholder={placeholder}
        defaultValue={defaultValue}
        onChange={(e) => onChange?.(e)}
      />
    </InputGroup>
  )
}

type T_FilterSelect = {
  name: string;
  placeholder?: string;
  defaultValue?: string | null;
  onChange?: (e: string | null) => void;
  options: {
    label: string;
    value: string | null;
  }[];
  className?: string;
}

export const FilterSelect = ({ name, placeholder, defaultValue, onChange, options, className }: T_FilterSelect) => {
  const [value, setValue] = useState<string | null | undefined>(defaultValue);

  return (
    <Select
      items={options}
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(e) => {
        setValue(e);
        onChange?.(e);
      }}
    >
      <SelectTrigger className={cn("w-fit min-w-48 h-12! bg-card shadow rounded-full", className)}>
        <SelectValue placeholder={placeholder ?? "Select Option"}>
          {(val) => {
            const selected = options?.find((option) => option.value === val);
            return selected?.label ?? placeholder ?? "Select Option";
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {options?.map((option, idx) => (
            <SelectItem key={`table-data-filter-select-option-${idx}`} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}