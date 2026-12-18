import { useId, type ComponentProps } from "react";

interface InputProps extends ComponentProps<"input"> {
  label: string;
  helperText?: string;
  /** 값이 있으면 오류 상태가 되고 helperText 대신 표시된다. */
  error?: string;
}

export default function Input({
  label,
  helperText,
  error,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const message = error || helperText;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-caption">
        {label}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={!!error}
        aria-describedby={message ? `${id}-message` : undefined}
        className={`h-12 w-full rounded-lg border px-[15px] outline-none placeholder:text-neutral-600 ${
          error
            ? "border-red-500 bg-red-100 hover:border-red-600 focus:border-red-500 focus:bg-white active:border-red-700 active:bg-red-100"
            : "border-neutral-300 bg-white hover:border-primary-300 focus:border-primary-500 active:border-primary-400 active:bg-primary-100"
        }`}
      />
      {message && (
        <p
          id={`${id}-message`}
          className={`text-caption ${error ? "text-red-500" : "text-neutral-600"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
