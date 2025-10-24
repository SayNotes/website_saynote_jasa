import { useState } from "react";

const Quantity = ({ initialQuantity = 0, min = 0, max = 999, onChange, fullWidth = false }) => {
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
        <div className={`flex items-center bg-slate-700 rounded-lg overflow-hidden border border-slate-600 ${fullWidth ? 'w-full justify-center' : 'inline-flex'}`}>
            <button
                onClick={handleDecrement}
                disabled={isMinReached}
                className="w-8 h-8 flex items-center justify-center text-white font-semibold
                transition-all duration-200 hover:bg-slate-600 active:bg-slate-500
                disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-700"
                aria-label="Kurangi jumlah"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                </svg>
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
                className="w-12 h-8 text-sm text-center font-semibold bg-slate-800 text-white
                border-x border-slate-600 focus:outline-none focus:bg-slate-750
                [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            
            <button
                onClick={handleIncrement}
                disabled={isMaxReached}
                className="w-8 h-8 flex items-center justify-center text-white font-semibold
                transition-all duration-200 hover:bg-slate-600 active:bg-slate-500
                disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-700"
                aria-label="Tambah jumlah"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
            </button>
        </div>
    );
};

export default Quantity;