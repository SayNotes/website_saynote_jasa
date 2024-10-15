import ButtonFit from "../../Elements/ButtonFit";
import ScrollX from "../../Elements/ScrollX";
const ListCategory = () => {
    return (
        <ScrollX className="relative gap-2 overflow-hidden flex items-center w-full mt-2 font-poppins-regular">
            <ButtonFit className="btn-category" variant="teal">
                Category 1
            </ButtonFit>
            <ButtonFit className="btn-category" variant="teal">
                Category 2
            </ButtonFit>
            <ButtonFit className="btn-category" variant="teal">
                Category 3
            </ButtonFit>
            <ButtonFit className="btn-category">
                Category 4
            </ButtonFit>
            <ButtonFit className="btn-category">
                Category 2
            </ButtonFit>
            <ButtonFit className="btn-category">
                Category 3
            </ButtonFit>
            <ButtonFit className="btn-category">
                Category 4
            </ButtonFit>
        </ScrollX>
    );
};

export default ListCategory;