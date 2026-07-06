import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

type IconButtonButtonProps = {
  as?: "button";
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children">;

type IconButtonLinkProps = {
  as: "a";
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children">;

type IconButtonProps = (IconButtonButtonProps | IconButtonLinkProps) & {
  children: ReactNode;
  className?: string;
};

const baseClassName =
  "inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700";

export function IconButton({ as = "button", children, className, ...props }: IconButtonProps) {
  if (as === "a") {
    const { href, ...anchorProps } = props as IconButtonLinkProps;

    return (
      <a
        href={href}
        className={`${baseClassName} ${className ?? ""}`.trim()}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={`${baseClassName} ${className ?? ""}`.trim()}
      {...(props as IconButtonButtonProps)}
    >
      {children}
    </button>
  );
}

