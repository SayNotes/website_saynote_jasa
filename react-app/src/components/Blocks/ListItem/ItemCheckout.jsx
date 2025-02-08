import { useState } from "react";
import ItemPrice from "./ItemPrice";

const ItemCheckout = () => {
    const [showModal, setShowModal] = useState(false);

    return (
        <div className="w-11/12 bg-teal-100 text-white shadow-md p-4 mb-4 flex justify-between items-center rounded-lg">
            <ItemPrice title="Total">1000000</ItemPrice>
            <div className="flex gap-4">
                <button className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm">Payment</button>
                <a href="#" onClick={() => setShowModal(true)} className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm">WhatsApp</a>
            </div>
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-teal-900 text-white p-6 rounded-lg shadow-lg text-center">
                        <p className="text-sm font-semibold mb-4">Tindakan ini akan mengalihkan ke WhatsApp.</p>
                        <div className="flex justify-center gap-4">
                            <a href="https://wa.me/6281234567890" className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm">Lanjutkan</a>
                            <button onClick={() => setShowModal(false)} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm">Batal</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ItemCheckout;



