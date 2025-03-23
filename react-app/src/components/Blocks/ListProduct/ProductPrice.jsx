import LabelPrice from "../../Elements/LabelPrice";

const ProductPrice = ({ children }) => {
    return (
        <div className="flex items-center gap-1">
            <h1 className=" bg-indigo-950 rounded-sm p-1 border border-indigo-800 text-indigo-100 text-xs ">Rp</h1>
            <LabelPrice size="xs" classname="text-indigo-100">{children}</LabelPrice>
        </div>
    );
}

export default ProductPrice;