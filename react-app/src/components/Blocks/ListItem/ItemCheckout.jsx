import { useState } from "react";
import PropTypes from "prop-types";
import ItemPrice from "./ItemPrice";

const ItemCheckout = ({ subTotal = 0, discount = 0, waNumber }) => {
    const [showModal, setShowModal] = useState(false);
    const [showDetail, setShowDetail] = useState(false);
    const total = subTotal - discount < 0 ? 0 : subTotal - discount;

    if (isNaN(total)) {
        console.error("Total is not a number");
    }

    return (
        <div className="w-11/12 bg-slate-0 shadow-md p-4 mb-9 flex flex-col gap-3 items-center rounded-lg">
            <div className="flex flex-col w-full font-poppins-medium gap-2">
                {[
                    { label: "Sub Total", value: subTotal },
                    { label: "Diskon", value: discount },
                    { label: "Total", value: total },
                ].map((item, index) => (
                    <div key={index} className="flex justify-between border-b border-slate-700">
                        <h1 className="text-slate-50 text-xs">{item.label}</h1>
                        <ItemPrice>{item.value}</ItemPrice>
                    </div>
                ))}
            </div>
            <div className="flex w-full">
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm w-full">
                    WhatsApp
                </button>
            </div>
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 animate-fade-in">
                    <div className="bg-teal-900 text-white p-6 rounded-lg shadow-lg text-center">
                        <p className="text-sm font-semibold mb-4">
                            Tindakan ini akan mengalihkan ke WhatsApp.
                        </p>
                        <div className="flex justify-center gap-4">
                            <a
                                onClick={() => setShowModal(false)}
                                href={`https://wa.me/${waNumber}`}
                                target="_blank"
                                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm">
                                Lanjutkan
                            </a>
                            <button
                                onClick={() => setShowModal(false)}
                                className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm">
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
ItemCheckout.propTypes = {
    subTotal: PropTypes.number,
    discount: PropTypes.number,
    total: PropTypes.number,
    waNumber: PropTypes.string.isRequired,
};

export default ItemCheckout;
