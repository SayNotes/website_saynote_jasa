import LabelPrice from "../../Elements/LabelPrice";

const ProductPrice = ({ children }) => {
    return (
        <div className="flex items-center gap-1">
            <h1 className=" bg-slate-800 px-1 rounded-lg text-white text-xs">Rp</h1>
            <LabelPrice size="sm">{children}</LabelPrice>
        </div>
    );
}

export default ProductPrice;