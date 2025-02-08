import Header from "../Header";
import ListCategory from "../Blocks/ListCategory";
import ListProduct from "../Blocks/ListProduct";
import ListBanner from "../Blocks/ListBanner";
import ListOption from "../Blocks/ListOption";

const ItemsLayout = () => {
    return (
        <>
            <Header />
            <ListBanner />
            <ListOption />
            <ListCategory />
            <ListProduct />
        </>
    );
};

export default ItemsLayout;
