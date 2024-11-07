import ButtonFit from "../../Elements/ButtonFit";
import ScrollX from "../../Elements/ScrollX";


const toggle = () => {
    this.setState({ open: !this.state.open });
    this.variants = "gray";
};
const Category = () => {
    return (
        <ScrollX classname="gap-2 overflow-hidden flex items-center w-full mt-2 font-poppins-regular">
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
        </ScrollX>
    );
};

export default Category;