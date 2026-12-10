import { useId, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

/** Label + control + hint, wired up for accessibility. */
export const Field = ({ label, hint, icon: Icon, children, id: idProp, trailing }) => {
  const autoId = useId();
  const id = idProp || autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const control = typeof children === "function" ? children({ id, "aria-describedby": hintId }) : children;

  return (
    <div>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="field-label">
            {label}
          </label>
          {trailing}
        </div>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-subtle" strokeWidth={1.75} />
        )}
        {control}
      </div>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  );
};

export const PasswordInput = ({ className = "", ...props }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`input input-bordered w-full pr-11 ${className}`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="icon-btn absolute right-1 top-1/2 size-9 -translate-y-1/2"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        {visible ? <EyeOffIcon className="size-4" strokeWidth={1.75} /> : <EyeIcon className="size-4" strokeWidth={1.75} />}
      </button>
    </div>
  );
};

export const FormError = ({ children }) =>
  children ? (
    <div role="alert" className="flex items-start gap-2.5 rounded-btn border border-error/25 bg-error/10 px-3.5 py-2.5 text-sm text-error">
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-error" aria-hidden="true" />
      <span>{children}</span>
    </div>
  ) : null;
