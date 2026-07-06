import {
  cloneElement,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";

type TooltipContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  tooltipId: string;
};

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext() {
  const context = useContext(TooltipContext);

  if (!context) {
    throw new Error("Tooltip components must be used within Tooltip.Root");
  }

  return context;
}

function mergeHandler<T extends ((event: any) => void) | undefined>(
  original: T,
  next: T,
) {
  if (!next) {
    return original;
  }

  if (!original) {
    return next;
  }

  return ((event: any) => {
    original(event as never);
    next(event as never);
  }) as T;
}

type TriggerProps = {
  render: ReactElement<{
    onMouseEnter?: React.MouseEventHandler<HTMLElement>;
    onMouseLeave?: React.MouseEventHandler<HTMLElement>;
    onFocus?: React.FocusEventHandler<HTMLElement>;
    onBlur?: React.FocusEventHandler<HTMLElement>;
  }>;
};

function Trigger({ render }: TriggerProps) {
  const { isOpen, open, close, tooltipId } = useTooltipContext();

  if (!isValidElement(render)) {
    return null;
  }

  const existingOnMouseEnter = render.props.onMouseEnter;
  const existingOnMouseLeave = render.props.onMouseLeave;
  const existingOnFocus = render.props.onFocus;
  const existingOnBlur = render.props.onBlur;

  return cloneElement(render, {
    "aria-describedby": isOpen ? tooltipId : undefined,
    onMouseEnter: mergeHandler(existingOnMouseEnter, () => {
      open();
    }),
    onMouseLeave: mergeHandler(existingOnMouseLeave, () => {
      close();
    }),
    onFocus: mergeHandler(existingOnFocus, () => {
      open();
    }),
    onBlur: mergeHandler(existingOnBlur, () => {
      close();
    }),
  });
}

function Popup({ children }: { children: ReactNode }) {
  const { isOpen, tooltipId } = useTooltipContext();

  if (!isOpen) {
    return null;
  }

  return (
    <div
      id={tooltipId}
      role="tooltip"
      className="pointer-events-none absolute -bottom-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md border border-slate-200 bg-slate-900 px-2 py-1 text-xs text-white shadow-md dark:border-slate-700 dark:bg-slate-100 dark:text-slate-900"
    >
      {children}
    </div>
  );
}

type RootProps = {
  children: ReactNode;
  className?: string;
};

function TooltipRoot({ children, className = "" }: RootProps) {
  const [isOpen, setIsOpen] = useState(false);
  const tooltipId = useId();

  const contextValue = useMemo(
    () => ({ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false), tooltipId }),
    [isOpen, tooltipId],
  );

  return (
    <TooltipContext.Provider value={contextValue}>
      <div className={`relative inline-flex ${className}`.trim()}>{children}</div>
    </TooltipContext.Provider>
  );
}

type TooltipType = {
  ({ children, className }: RootProps): ReactNode;
  Root: typeof TooltipRoot;
  Trigger: typeof Trigger;
  Popup: typeof Popup;
};

export const Tooltip = Object.assign(TooltipRoot, {
  Root: TooltipRoot,
  Trigger,
  Popup,
}) as TooltipType;
