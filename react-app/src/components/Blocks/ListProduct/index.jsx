import Product from "./Product";
import ScrollX from "../../Elements/ScrollX";
import ProductLabel from "./ProductLabel";


const products = [
    {
        id: 1,
        name: "Product 1",
        price : 10000,

    },
    {
        id: 2,
        name: "Product 2",
        price : 20000,
    },
    {
        id: 3,
        name: "Product 3",
        price : 30000,
    },
    // Add more products as needed
];

const ListProduct = () => {
    return (
        <div className="flex justify-center items-center w-full gap-section">
            <div className="w-11/12 gap-3">
                
                <ProductLabel source="/aasdasd">Name</ProductLabel>
                <ScrollX classname="gap-2 overflow-hidden flex items-center w-full font-poppins-regular ">
                        <Product image={`../../../../public/images/image.png`} price={9900}>
                            Lorem
                        </Product>
                    {products.map((product) => (
                        <Product
                            key={product.id}
                            image={`../../../../public/images/imag`}
                            price={product.price}
                        >
                            {product.name}
                        </Product>
                    ))}
                </ScrollX>

            </div>
        </div>
    );
}

export default ListProduct;
