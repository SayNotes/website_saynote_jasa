import ImageCart from "../../Elements/ImageCart";
import LabelName from "../../Elements/LabelName";
import ButtonFit from "../../Elements/ButtonFit";
import ProductPrice from "./ProductPrice";

const Product = ({ children, image, price }) => {
    return (
        <div className="flex flex-col bg-slate-800 p-2 rounded-md md:min-w-40 min-w-32 gap-0.5">
            <ImageCart images={image}/>
            <LabelName size="xs">
                {children}
            </LabelName>
            <ProductPrice>{price}</ProductPrice>
            <ButtonFit classname={"btn-primary mt-2"}>Tambahkan</ButtonFit>
        </div>
    );
}

export default Product;