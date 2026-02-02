import { useState } from "react";
import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import ItemPrice from "./ItemPrice";
import Quantity from "../../Elements/Quantity";
import { TrashIcon } from "@heroicons/react/24/solid";

const Item = ({ id, name, price, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => onDelete(id), 100);
  };

  return (
    <div
      className={`h-fit bg-slate-800 rounded-lg p-3 sm:p-4 transition-all duration-100
      ${isDeleting ? "opacity-0 translate-x-10" : "opacity-100 translate-y-0"}`}
    >
      {/* Mobile Layout */}
      <div className="md:hidden gap-2 flex flex-col">
        <div className="flex gap-2 from-slate-700 to-slate-800 p-2 bg-gradient-to-r border border-slate-700 rounded-md">
          {/* Gambar */}
          <div className="w-16 h-16 flex-shrink-0">
            <ImageCart images="../../../../public/test.jpg" />
          </div>

          <div className="flex-col flex">
            <LabelName size="xs">{name}</LabelName>
            <ItemPrice>{price}</ItemPrice>
          </div>
        </div>

        <div className="flex gap-4 justify-between">
          <Quantity initialQuantity={0} />
          <button
            onClick={handleDelete}
            className="rounded-lg w-9 h-9 bg-slate-50 hover:bg-slate-200 text-slate-800 transition-colors duration-300 flex items-center justify-center"
            aria-label="Hapus item"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:flex md:items-center md:gap-4">
        <div className="w-20 h-20 flex-shrink-0">
          <ImageCart images="../../../../public/test.jpg" />
        </div>

        <div className="flex-1 min-w-0">
          <LabelName size="xs">{name}</LabelName>
          <ItemPrice>{price}</ItemPrice>
        </div>

        <div className="">
          <Quantity initialQuantity={0} fullWidth={true} />
        </div>

        <div className="flex gap-4 justify-between">
          <button
            onClick={handleDelete}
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
