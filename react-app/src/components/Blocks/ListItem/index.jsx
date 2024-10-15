import Title from "../../Elements/Title";
import ListCategory from "./ListCategory";

const ListItem = () => {
    return (
        <div className="flex flex-col items-center w-full mt-3">
            <div className="w-11/12">
                <Title>Kategori</Title>
                <ListCategory></ListCategory>
            </div>
        </div>
    );
}

export default ListItem;
