import {
  Hash,
  Image as ImageIcon,
  ListOrdered,
  Smartphone,
  Type,
} from "lucide-react";
import type { ToolIconName } from "@/data/tools";

interface ToolIconProps {
  name: ToolIconName;
  className?: string;
}

export function ToolIcon({ name, className = "h-5 w-5" }: ToolIconProps) {
  switch (name) {
    case "smartphone":
      return <Smartphone className={className} aria-hidden="true" />;
    case "image":
      return <ImageIcon className={className} aria-hidden="true" />;
    case "list-ordered":
      return <ListOrdered className={className} aria-hidden="true" />;
    case "type":
      return <Type className={className} aria-hidden="true" />;
    case "hash":
      return <Hash className={className} aria-hidden="true" />;
  }
}
