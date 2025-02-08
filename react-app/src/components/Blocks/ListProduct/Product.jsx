import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import LabelPrice from "../../Elements/LabelPrice";
import ButtonFit from "../../Elements/ButtonFit";
import ProductPrice from "./ProductPrice";

const Product = ({ children, image, price }) => {
    return (
        <div className="flex flex-col bg-white p-2 rounded-lg border-slate-300 border-b-2 min-max-40">
            <ImageCart images={image}/>
            <LabelName size="xs">
                {children}
            </LabelName>
            <ProductPrice>{price}</ProductPrice>
            <ButtonFit classname={"btn-category mt-1"} variants={"teal"}>Tambahkan</ButtonFit>
        </div>
    );
}

export default Product;