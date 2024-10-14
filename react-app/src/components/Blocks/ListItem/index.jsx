import ButtonFit from "../../Elements/ButtonFit";
import ScrollX from "../../Elements/ScrollX";
import Title from "../../Elements/Title";

const ListItem = () => {
    return (
        <div className="flex flex-col items-center w-full mt-3">
            <div className="w-11/12">
                <Title>Kategori</Title>
                <ScrollX classname="list-category relative gap-2 overflow-hidden flex items-center w-full mt-2 font-poppins-regular ">
                    <ButtonFit classname="btn-category " variants="teal">Category 1</ButtonFit>
                    <ButtonFit classname="btn-category" variants="teal">Category 2</ButtonFit>
                    <ButtonFit classname="btn-category" variants="teal">Category 3</ButtonFit>
                    <ButtonFit classname="btn-category" variants="">Category 4</ButtonFit>
                    <ButtonFit classname="btn-category" variants="">Category 2</ButtonFit>
                    <ButtonFit classname="btn-category" variants="">Category 3</ButtonFit>
                    <ButtonFit classname="btn-category" variants="">Category 4</ButtonFit>
                </ScrollX>
            </div>
        </div>
    );
}

export default ListItem;
