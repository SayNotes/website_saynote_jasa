import Header from "../Header";
import ListCategory from "../../components/Blocks/ListCategory";
import ListProduct from "../../components/Blocks/ListProduct";
import ListBanner from "../../components/Blocks/ListBanner";

const ItemsLayout = () => {
    return (
        <div className="min-h-screen bg-sky-50">
            <Header />
            <ListBanner />
            <ListCategory />
            <ListProduct />
        </div>
    );
};

export default ItemsLayout;
