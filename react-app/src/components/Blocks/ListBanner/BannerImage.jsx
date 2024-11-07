const BannerImage = ({image}) => {
    return (
        <div className="w-full aspect-video bg-teal-700 rounded-lg">
            <img src={image} className="w-full h-full object-cover rounded-lg"/>
        </div>
    )
};

export default BannerImage;