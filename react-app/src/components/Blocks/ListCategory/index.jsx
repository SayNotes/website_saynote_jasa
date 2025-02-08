import Title from "../../Elements/Title";
import Category from "./Category";

const ListCategory = () => {
    return (
        <div className="flex flex-col items-center w-full mt-3">
            <div className="w-11/12">
                <Title>Kategori</Title>
                <Category></Category>
            </div>
        </div>
    );
}

export default ListCategory;
