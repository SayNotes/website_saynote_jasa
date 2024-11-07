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
        <div className="quantity flex gap-1 mt-2 h-8">
            <button onClick={handleDecrement} className="btn-quantity-bag">
                -
            </button>
            <input
                placeholder="Jumlah"
                type="number"
                value={quantity || ""}
                onChange={handleChange}
                className="appearance-none p-1 font-poppinsregular text-center text-xs w-full rounded-lg bg-violet-100"
            />
            <button onClick={handleIncrement} className="btn-quantity-bag">
                +
            </button>
        </div>
    );
};


export default Quantity;

