import { useState } from "react";
import PropTypes from "prop-types";
import ItemPrice from "./ItemPrice";

const ItemCheckout = ({ subTotal = 0, discount = 0, waNumber }) => {
  const [showModal, setShowModal] = useState(false);

  // Pastikan semua nilai adalah number
  const sub = Number(subTotal);
  const dis = Number(discount);
  const total = sub - dis < 0 ? 0 : sub - dis;

  if (isNaN(total)) {
    console.error("Total is not a number");
  }

  return (
    <div className="w-11/12 bg-slate-800 shadow-md p-4 mb-9 flex flex-col gap-3 items-center rounded-lg">
      <div className="flex flex-col w-full font-poppins-medium gap-2">
        {[
          { label: "Sub Total", value: sub },
          { label: "Diskon", value: dis },
          { label: "Total", value: total },
        ].map((item, index) => (
          <div
            key={index}
            className="flex justify-between border-b border-slate-700"
          >
            <h1 className="text-slate-50 text-xs">{item.label}</h1>
            <ItemPrice>{item.value}</ItemPrice>
          </div>
        ))}
      </div>

      <div className="flex w-full">
        <button
          onClick={() => setShowModal(true)}
          className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm w-full"
        >
          WhatsApp
        </button>
      </div>

      {/* Modal konfirmasi WhatsApp */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 animate-fade-in z-50">
          <div className="bg-teal-900 text-white p-6 rounded-lg shadow-lg text-center">
            <p className="text-sm font-semibold mb-4">
              Tindakan ini akan mengalihkan ke WhatsApp.
            </p>
            <div className="flex justify-center gap-4">
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTimeout(() => setShowModal(false), 100)}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm"
              >
                Lanjutkan
              </a>
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm"
              >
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
  waNumber: PropTypes.string.isRequired,
};

export default ItemCheckout;
