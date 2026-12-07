interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

/** Number input limited to 1-99. */
export default function QuantityInput({ value, onChange, label = "Quantity" }: Props) {
  return (
    <input
      type="number"
      className="quantity-input"
      aria-label={label}
      min={1}
      max={99}
      value={value}
      onChange={(event) => {
        const next = Math.min(Math.max(Number(event.target.value) || 1, 1), 99);
        onChange(next);
      }}
    />
  );
}
