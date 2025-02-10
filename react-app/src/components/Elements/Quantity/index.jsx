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
        <div className="flex items-center gap-1 p-1 bg-white shadow-sm rounded-lg border border-gray-300">
            <button
                onClick={handleDecrement}
                className="w-7 h-7 bg-teal-600 text-white text-sm rounded-lg font-poppins-medium
                flex items-center justify-center transition-all duration-150 hover:bg-teal-700 active:scale-90"
            >
                −
            </button>
            <input
                type="number"
                value={quantity || ""}
                placeholder="0"
                onChange={handleChange}
                style={{
                    WebkitAppearance: "none",
                    MozAppearance: "textfield",
                    appearance: "textfield",
                }} 
                className="w-10 h-7 text-sm text-center font-medium bg-gray-100 text-gray-900 rounded-lg
                border border-gray-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-500 outline-none"
            />
            <button
                onClick={handleIncrement}
                className="w-7 h-7 bg-teal-600 text-white text-sm rounded-lg font-poppins-medium 
                flex items-center justify-center transition-all duration-150 hover:bg-teal-700 active:scale-90"
            >
                +
            </button>
        </div>
    );
};

export default Quantity;
