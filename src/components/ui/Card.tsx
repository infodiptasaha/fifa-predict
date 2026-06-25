import { HTMLAttributes, InputHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "rounded-lg border border-border bg-card shadow-sm",
        className
      )}
      {...props}
    />
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, wrapperClassName, id, ...props }, ref) => {
    return (
      <div className={clsx("flex flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label
            htmlFor={id}
            className="text-sm font-medium text-foreground/80"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={clsx(
            "rounded-md border border-border bg-background px-3 py-2.5 text-sm text-foreground",
            "placeholder:text-foreground/40",
            "focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error && "border-alert focus:ring-alert focus:border-alert",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-alert">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
