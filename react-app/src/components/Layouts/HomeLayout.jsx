import Header from "../Blocks/Header";
import ListCategory from "../Blocks/ListCategory";
import ListProduct from "../Blocks/ListProduct";
import ListBanner from "../Blocks/ListBanner";
import ListOption from "../Blocks/ListOption";
import ListMedia from "../Blocks/ListMedia";

const ItemsLayout = () => {
    return (
        <>
            <Header linked="/cart" iconName="cart" />
            <ListBanner />
            <ListOption />
            <ListCategory />
            <ListProduct />
            <ListProduct />
            <ListMedia />
        </>
    );
};

export default ItemsLayout;
