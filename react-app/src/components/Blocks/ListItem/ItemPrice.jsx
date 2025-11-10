import LabelPrice from "../../Elements/LabelPrice";

const ItemPrice = ({ children }) => {
    return (
        <div className="flex items-center gap-1">
            <h1 className="from-lime-500 to-transparent bg-gradient-to-r rounded-sm px-1 text-amber-50 text-xs font-poppins-medium">Rp</h1>
            <LabelPrice size="xs" classname="text-slate-100 font-poppins-regular">{children}</LabelPrice>
        </div>
    );
}

export default ItemPrice;