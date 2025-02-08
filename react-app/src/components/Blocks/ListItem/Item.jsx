import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import ItemPrice from "./ItemPrice";
import Quantity from "../../Elements/Quantity";

const Item = () => {
    return (
        <div className="w-full flex justify-between h-20 shadow-md p-1 rounded-lg">
            <ImageCart images="../../../../public/test.jpg" className="h-full"></ImageCart>
            <div className="flex flex-col justify-center gap-1 px-2 w-full">
                <LabelName size="xs">Lorem ipsum dolor sit.</LabelName>
                <ItemPrice title="Rp">1000000</ItemPrice>
            </div>
            <div className="w-64 flex items-center">
                <Quantity></Quantity>
            </div>
        </div>

    )
}

export default Item;