const ImageCart = ({ images }) => {
    return (
        <div className="w-full bg-teal-700 aspect-square rounded-lg">
            <img src={images} alt="Tidak Ada Gambar" className="w-full h-full object-cover rounded-lg" />
        </div>
    );
};


export default ImageCart;