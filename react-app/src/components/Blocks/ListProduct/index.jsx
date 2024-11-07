import Product from "./Product";
import ScrollX from "../../Elements/ScrollX";
import ProductLabel from "./ProductLabel";

const ListProduct = () => {
    return (
        <div className="flex justify-center items-center w-full mt-2">
            <div className="w-11/12">

                <ProductLabel source="/aasdasd">Name</ProductLabel>
                <ScrollX classname="gap-2 overflow-hidden flex items-center w-full font-poppins-regular">
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                </ScrollX>

                <ProductLabel source="/aasdasd">Name</ProductLabel>
                <ScrollX classname="gap-2 overflow-hidden flex items-center w-full font-poppins-regular">
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                    <Product image="../../../../public/test.jpg" price={10000}>
                    Lorem.
                    </Product>
                </ScrollX>

            </div>
        </div>
    );
}

export default ListProduct;