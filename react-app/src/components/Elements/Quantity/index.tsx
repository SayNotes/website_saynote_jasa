"use client";

import React, { useState, useEffect } from "react";
import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";

interface QuantityProps {
  initialQuantity?: number;
  min?: number;
  max?: number;
  onChange?: (val: number) => void;
}

const Quantity: React.FC<QuantityProps> = ({
  initialQuantity = 1,
  min = 0,
  max = 9999,
  onChange,
}) => {
  const [quantity, setQuantity] = useState<number | "">(initialQuantity);
  useEffect(() => setQuantity(initialQuantity), [initialQuantity]);

  const updateQuantity = (newValue: number) => {
    if (newValue >= min && newValue <= max) {
      setQuantity(newValue);
      onChange?.(newValue);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      onChange?.(min);
    } else if (quantity > max) {
      setQuantity(max);
      onChange?.(max);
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

  const numericQty = quantity === "" ? min : quantity;
  const isMinReached = numericQty <= min;
  const isMaxReached = numericQty >= max;

  return (
    <div className="inline-flex items-center bg-zinc-950 border border-zinc-800 rounded-md p-1 gap-1">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={isMinReached}
        className={`w-7 h-7 flex items-center justify-center text-zinc-200 bg-zinc-900 border border-zinc-800 transition-colors rounded-sm ${
          isMinReached
            ? "opacity-40 cursor-not-allowed"
            : "hover:bg-brand/15 hover:border-brand/50 hover:text-brand-light"
        }`}
        aria-label="Kurangi jumlah"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>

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
          appearance: "textfield",
        }}
        className="w-11 sm:w-12 h-7 text-xs sm:text-sm font-poppins-semi text-center bg-transparent text-zinc-100 focus:outline-none focus:bg-zinc-900 rounded-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />

      <button
        type="button"
        onClick={handleIncrement}
        disabled={isMaxReached}
        className={`w-7 h-7 flex items-center justify-center text-zinc-200 bg-zinc-900 border border-zinc-800 transition-colors rounded-sm ${
          isMaxReached
            ? "opacity-40 cursor-not-allowed"
            : "hover:bg-brand/15 hover:border-brand/50 hover:text-brand-light"
        }`}
        aria-label="Tambah jumlah"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default Quantity;
