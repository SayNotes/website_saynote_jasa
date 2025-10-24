import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import ItemPrice from "./ItemPrice";
import Quantity from "../../Elements/Quantity";
import { TrashIcon } from "@heroicons/react/24/solid";

const Item = () => {
    return (
        <div className="w-full bg-slate-800 hover:bg-slate-900 transition-all duration-300 rounded-lg p-3 sm:p-4">
            {/* Mobile Layout */}
            <div className="md:hidden">
                {/* Row 1: Image + Info + Trash */}
                <div className="flex items-center gap-3 mb-3">
                    {/* Gambar */}
                    <div className="w-16 h-16 flex-shrink-0">
                        <ImageCart images="../../../../public/test.jpg" />
                    </div>

                    {/* Info Produk */}
                    <div className="flex-1 min-w-0">
                        <LabelName size="xs">Lorem ipsum dolor sit.</LabelName>
                        <ItemPrice title="Rp">1000000</ItemPrice>
                    </div>

                    {/* Trash */}
                    <button 
                        className=" rounded-lg p-2 bg-slate-50 text-slate-800"
                        aria-label="Hapus item"
                    >
                        <TrashIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Row 2: Quantity (kiri bawah) */}
                <Quantity initialQuantity={0} />
            </div>

            {/* Desktop/Tablet Layout */}
            <div className="hidden md:flex md:items-center md:gap-4">
                {/* Gambar */}
                <div className="w-20 h-20 flex-shrink-0">
                    <ImageCart images="../../../../public/test.jpg" />
                </div>

                {/* Info Produk */}
                <div className="flex-1 min-w-0">
                    <LabelName size="xs">Lorem ipsum dolor sit.</LabelName>
                    <ItemPrice title="Rp">1000000</ItemPrice>
                </div>

                {/* Quantity */}
                <div className="flex-shrink-0">
                    <Quantity initialQuantity={0} />
                </div>

                {/* Trash */}
                <button 
                    className="flex-shrink-0 p-1.5 rounded-lg bg-slate-50 text-slate-800"
                    aria-label="Hapus item"
                >
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

export default Item;