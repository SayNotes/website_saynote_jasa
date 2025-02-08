import { useState } from "react";

const Quantity = ({ initialQuantity = 0 }) => {
    const [quantity, setQuantity] = useState(initialQuantity);

    const handleChange = (e) => {
        const newValue = e.target.valueAsNumber;
        if (!isNaN(newValue) && newValue >= 0) {
            setQuantity(newValue);
        }
    };

    const handleIncrement = () => {
        setQuantity(quantity + 1);
    };

    const handleDecrement = () => {
        if (quantity > 0) {
            setQuantity(quantity - 1);
        }
    };

    return (
        <div className="quantity flex items-center gap-1 p-3 w-full max-w-xs">
            <button
                onClick={handleDecrement}
                className="w-8 h-8 bg-teal-700 text-white text-lg font-bold flex items-center justify-center rounded-lg font-poppins-regular"
            >
                -
            </button>
            <input
                placeholder="Jumlah"
                type="number"
                value={quantity || ""}
                onChange={handleChange}
                className="w-10 h-8 text-center text-xs bg-slate-200 text-gray-900 
                   appearance-none placeholder-gray-500 rounded-lg
                   focus:outline-none focus:ring-2 focus:ring-teal-700"
                style={{
                    WebkitAppearance: "none",
                    MozAppearance: "textfield",
                    appearance: "textfield",
                }}
            />
            <button
                onClick={handleIncrement}
                className="w-8 h-8 bg-teal-700 text-white text-lg font-bold flex items-center justify-center rounded-lg font-poppins-regular"
            >
                +
            </button>
        </div>
    );
};

export default Quantity;
