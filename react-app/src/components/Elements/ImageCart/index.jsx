const ImageCart = ({ images }) => {
    return (
        <div className="bg-indigo-700 text-indigo-100 text-xs aspect-square rounded-lg">
            <img src={images} alt="" className="w-full h-full object-cover rounded-lg" />
        </div>
    );
};


export default ImageCart;