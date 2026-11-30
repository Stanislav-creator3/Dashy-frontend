"use client";

import { ACCESS_LEVEL } from "@/entities/pages/model/page.types";
import LevelBadge from "@/entities/pages/ui/LevelBadge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/radixUi/ui/select";

const OPTIONS: { value: ACCESS_LEVEL; label: string }[] = [
  { value: ACCESS_LEVEL.NONE, label: "Нет доступа" },
  { value: ACCESS_LEVEL.VIEW, label: "Просмотр" },
  { value: ACCESS_LEVEL.MEMBER, label: "Участник" },
  { value: ACCESS_LEVEL.EDIT, label: "Редактирование" },
];

export default function AccessLevelSelect({
  value,
  onChange,
  disabled,
  ariaLabel,
}: {
  value: ACCESS_LEVEL;
  onChange: (value: ACCESS_LEVEL) => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(level) => onChange(level as ACCESS_LEVEL)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="cursor-pointer border-border py-0 text-text hover:bg-bg-hover"
      >
        <SelectValue>
          <LevelBadge level={value} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {OPTIONS.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
