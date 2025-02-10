import LabelPrice from "../../Elements/LabelPrice";

const ProductPrice = ({ children }) => {
    return (
        <div className="flex items-center gap-1">
            <h1 className=" bg-amber-100 rounded-sm px-1 text-amber-600 text-xs border border-amber-600">Rp</h1>
            <LabelPrice size="xs">{children}</LabelPrice>
        </div>
    );
}

export default ProductPrice;