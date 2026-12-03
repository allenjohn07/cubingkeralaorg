import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { capitalizeRole } from "@/utils/member-utils";
import type { RoleType } from "@/types/member";
import { LINK_TRIGGER } from "@/lib/typography";

const ROLES: RoleType[] = ["member", "organiser", "co-founder"];

interface RoleSelectProps {
  value: string;
  onChange: (role: RoleType) => void;
}

/** Same bordered-trigger pattern as the rankings event filter, sized for a table cell. */
export function RoleSelect({ value, onChange }: RoleSelectProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={LINK_TRIGGER}>
        <span className="truncate">{capitalizeRole(value)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup value={value} onValueChange={(role) => onChange(role as RoleType)}>
          {ROLES.map((role) => (
            <DropdownMenuRadioItem key={role} value={role}>
              {capitalizeRole(role)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
