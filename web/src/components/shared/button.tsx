type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "solid" | "outline";
};

export function Button({
  variant = "solid",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const look =
    variant === "solid"
      ? "bg-brand text-white hover:bg-brand-deep"
      : "border-[1.5px] border-brand text-brand hover:bg-brand hover:text-white";
  return (
    <button
      type={type}
      className={`min-h-12 rounded-full px-5 text-sm font-semibold transition active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${look} ${className}`}
      {...props}
    />
  );
}
