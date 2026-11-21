import React from "react";
import Product from "./Product";
import ScrollX from "@/components/Elements/ScrollX";
import ProductLabel from "./ProductLabel";

interface ProductItem {
  id: number;
  name: string;
  price: number;
  image: string;
}

const products: ProductItem[] = [
  {
    id: 1,
    name: "Express Supply Pass",
    price: 75000,
    image: "/images/image.png",
  },
  {
    id: 2,
    name: "Talos-II Pioneer Pass",
    price: 79000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
  },
  {
    id: 3,
    name: "980 + 110 Oneiric Shard",
    price: 235000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
  },
  {
    id: 4,
    name: "1980 + 260 Genesis Crystal",
    price: 450000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
  },
  {
    id: 5,
    name: "3280 Originium Prime",
    price: 750000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
  },
  {
    id: 6,
    name: "6480 + 1600 Oneiric Shard",
    price: 1490000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
  },
];

interface ListProductProps {
  title?: string;
}

const ListProduct: React.FC<ListProductProps> = ({ title = "Produk Populer" }) => {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
      <div className="flex flex-col gap-4">
        <ProductLabel source="/home">{title}</ProductLabel>
        <ScrollX classname="gap-4 flex items-stretch w-full font-poppins-regular py-1">
          {products.map((product) => (
            <Product
              key={product.id}
              image={product.image}
              price={product.price}
            >
              {product.name}
            </Product>
          ))}
        </ScrollX>
      </div>
    </section>
  );
};

export default ListProduct;
