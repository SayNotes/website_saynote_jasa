import BannerImage from "./BannerImage"
import BannerLabel from "./BannerLabel"

const Banner = ({ image, label }) => {
    return (
        <>
            <BannerImage image={image}/>
            <BannerLabel label={label}/>
        </>
    )
};

export default Banner;

