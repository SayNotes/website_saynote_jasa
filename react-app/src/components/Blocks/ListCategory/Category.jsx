import ButtonFit from "../../Elements/ButtonFit";
import ScrollX from "../../Elements/ScrollX";

const Category = () => {
    return (
        <ScrollX classname="gap-3 overflow-hidden flex items-center w-full font-poppins-regular mb-3">
            <ButtonFit classname="btn-category" toolgle variants="teal">
                Category 1
            </ButtonFit>
            <ButtonFit classname="btn-category" variants="teal">
                Category 2
            </ButtonFit>
            <ButtonFit classname="btn-category" variants="teal">
                Category 3
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 4
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 2
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 3
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 4
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 4
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 2
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 3
            </ButtonFit>
            <ButtonFit classname="btn-category">
                Category 4
            </ButtonFit>
        </ScrollX>
    );
};

export default Category;