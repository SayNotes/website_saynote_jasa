import { useState } from "react";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/solid";

const Quantity = ({ initialQuantity = 0, min = 0, max = 9999, onChange }) => {
  const [quantity, setQuantity] = useState(initialQuantity);

  const updateQuantity = (newValue) => {
    if (newValue >= min && newValue <= max) {
      setQuantity(newValue);
      onChange?.(newValue);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    if (value === "") {
      setQuantity("");
      return;
    }
    const newValue = parseInt(value, 10);
    if (!isNaN(newValue)) {
      updateQuantity(newValue);
    }
  };

  const handleBlur = () => {
    if (quantity === "" || quantity < min) {
      setQuantity(min);
    } else if (quantity > max) {
      setQuantity(max);
    }
  };

  const handleIncrement = () => {
    const currentValue = quantity === "" ? min : quantity;
    updateQuantity(currentValue + 1);
  };

  const handleDecrement = () => {
    const currentValue = quantity === "" ? min : quantity;
    updateQuantity(currentValue - 1);
  };

  const isMinReached = quantity <= min;
  const isMaxReached = quantity >= max;

  return (
    <div className="flex items-center overflow-hidden w-fit gap-2">
      {/* Tombol - */}
      <button
        onClick={handleDecrement}
        disabled={isMinReached}
        className={`w-9 h-9 flex items-center justify-center text-white bg-slate-700 transition-colors rounded-md
          ${isMinReached ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-600"}`}
        aria-label="Kurangi jumlah"
      >
        <MinusIcon className="w-4 h-4" />
      </button>

      {/* Input angka */}
      <input
        type="number"
        value={quantity}
        placeholder="0"
        onChange={handleChange}
        onBlur={handleBlur}
        min={min}
        max={max}
        style={{
          WebkitAppearance: "none",
          MozAppearance: "textfield",
          appearance: "textfield"
        }}
        className="w-24 h-9 text-sm text-center bg-slate-800 text-white
        border border-slate-600 focus:outline-none focus:bg-slate-700 rounded-md
        [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />

      {/* Tombol + */}
      <button
        onClick={handleIncrement}
        disabled={isMaxReached}
        className={`w-9 h-9 flex items-center justify-center text-white transition-colors bg-slate-700 rounded-md
          ${isMaxReached ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-600"}`}
        aria-label="Tambah jumlah"
      >
        <PlusIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Quantity;
