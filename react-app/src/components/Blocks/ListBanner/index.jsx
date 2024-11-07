import Banner from "./Banner";

const ListBanner = () => {
    return (
        <div className="w-full justify-center items-center flex flex-col pt-16 poppins-regular">
            <div className="w-11/12 mt-2">
                <Banner 
                    image=""
                    label="lorem dolot sit amet"
                />
            </div>
        </div>
    );
};

export default ListBanner;
