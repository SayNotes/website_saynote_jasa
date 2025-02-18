import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import ItemPrice from "./ItemPrice";
import Quantity from "../../Elements/Quantity";

const Item = () => {
    return (
        <div className="w-full flex justify-between h-24 p-2 rounded-xl bg-white hover:bg-teal-100 transition-all duration-300 border-b-2 border-slate-300">
            <ImageCart images="../../../../public/test.jpg" className="h-full"></ImageCart>
            <div className="flex flex-col justify-center gap-1 px-2 w-full">
                <LabelName size="xs">Lorem ipsum dolor sit.</LabelName>
                <ItemPrice title="Rp">1000000</ItemPrice>
            </div>
            <div className="flex items-center mt-2">
                <Quantity></Quantity>
            </div>
        </div>

    )
}

export default Item;