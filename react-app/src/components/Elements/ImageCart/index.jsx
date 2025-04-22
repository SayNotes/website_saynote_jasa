import { useState } from "react";

const ImageCart = ({ images }) => {
    const [imgSrc, setImgSrc] = useState(images);
    const [hasError, setHasError] = useState(false);
    const [style, setStyle] = useState({});

    const handleError = () => {
        if (!hasError) {
            setImgSrc("/images/default.jpg"); // Path yang benar
            setStyle({ opacity: 0.3 }); // Styling diterapkan dengan benar
            setHasError(true);
        }
    };

    return (
        <div className=" text-indigo-100 text-xs aspect-square" style={style}>
            <img
                src={imgSrc}
                alt=""
                className="w-full h-full object-cover rounded-md"
                onError={handleError}
            />
        </div>
    );
};

export default ImageCart;


