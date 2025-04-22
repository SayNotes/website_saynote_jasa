import Product from "./Product";
import ScrollX from "../../Elements/ScrollX";
import ProductLabel from "./ProductLabel";

const ListProduct = () => {
    return (
        <div className="flex justify-center items-center w-full gap-section">
            <div className="w-11/12 gap-3">
                
                <ProductLabel source="/aasdasd">Name</ProductLabel>
                <ScrollX classname="gap-2 overflow-hidden flex items-center w-full font-poppins-regular">
                        <Product image={`../../../../public/images/image.png`} price={9900}>
                            Lorem
                        </Product>
                    {[...Array(15)].map((_, index) => (
                        <Product key={index} image={`../../../../public/images/imag`} price={10000 + index * 1000}>
                            Lorem {index + 1}.
                        </Product>
                    ))}
                </ScrollX>

            </div>
        </div>
    );
}

export default ListProduct;
