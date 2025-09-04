import LabelPrice from "../../Elements/LabelPrice";

const ItemPrice = ({ children }) => {
    return (
        <div className="flex items-center gap-1">
            <h1 className=" bg-amber-100 rounded-sm px-1 text-amber-600 text-xs ">Rp</h1>
            <LabelPrice size="xs" classname="text-slate-50">{children}</LabelPrice>
        </div>
    );
}

export default ItemPrice;