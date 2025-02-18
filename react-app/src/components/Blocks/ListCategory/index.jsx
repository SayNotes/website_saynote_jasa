import Title from "../../Elements/Title";
import Category from "./Category";

const ListCategory = () => {
    return (
        <div className="flex flex-col items-center w-full gap-section">
            <div className="w-11/12 gap-3 flex flex-col">
                <Title>Kategori</Title>
                <Category></Category>
            </div>
        </div>
    );
}

export default ListCategory;
