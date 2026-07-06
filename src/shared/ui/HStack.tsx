import { type ReactNode } from "react";

type HStackProps = {
  children: ReactNode;
  gap?: 1 | 2 | 3 | 4;
  className?: string;
};

export function HStack({ children, gap = 2, className = "" }: HStackProps) {
  return (
    <div className={`flex items-center gap-${gap} ${className}`.trim()}>{children}</div>
  );
}

