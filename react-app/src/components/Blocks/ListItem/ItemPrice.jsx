import LabelPrice from "../../Elements/LabelPrice";

const ItemPrice = ({ children, title }) => {
    return (
        <div className="flex items-center gap-1">
            <h1 className=" bg-slate-800 px-1 rounded-lg text-white text-xs">{title}</h1>
            <LabelPrice size="sm">{children}</LabelPrice>
        </div>
    );
}

export default ItemPrice;