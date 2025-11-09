import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import ItemPrice from "./ItemPrice";
import Quantity from "../../Elements/Quantity";
import { TrashIcon } from "@heroicons/react/24/solid";

const Item = () => {
    return (
        <div className="flex flex-col bg-slate-800 rounded-lg p-3 sm:p-4">
            {/* Mobile Layout */}
            <div className="md:hidden gap-2 flex flex-col">
                {/* Row 1: Image + Info + Trash */}
                <div className="flex gap-2 from-slate-700 to-slate-800 bg-gradient-to-r p-2 rounded-lg">
                    {/* Gambar */}
                    <div className="w-16 h-16 flex-shrink-0">
                        <ImageCart images="../../../../public/test.jpg" />
                    </div>

                    {/* Info Produk */}
                    <div className="flex-col flex">
                        <LabelName size="xs">Barang Dari Database</LabelName>
                        <ItemPrice title="Rp">1000000</ItemPrice>
                    </div>

                    {/* Trash */}
                    
                </div>

                {/* Row 2: Quantity (kiri bawah) */}
                <div className="flex gap-4 justify-between">
                    <Quantity initialQuantity={0} />
                    <button 
                        className="rounded-lg w-9 h-9 bg-slate-50 hover:bg-slate-200 text-slate-800 transition-colors duration-300 flex items-center justify-center"
                        aria-label="Hapus item"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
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
                    <Quantity initialQuantity={0} fullWidth={true} />
                </div>

                {/* Trash */}
                <div className="flex gap-4 justify-between">
                    <button 
                        className="rounded-lg w-9 h-9 bg-slate-50 hover:bg-slate-200 text-slate-800 transition-colors duration-300 flex items-center justify-center"
                        aria-label="Hapus item"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Item;