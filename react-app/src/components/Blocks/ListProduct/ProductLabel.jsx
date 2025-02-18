const ProductLabel = ({ children, source }) => {
    return (
        <div className="w-full flex items-center justify-between relative font-poppins-regular text-teal-700 bg-teal-100 rounded-lg px-3 py-1 mb-3">
            <p className="text-xs font-medium">{children}</p>
            <a
                href={source}
                className="text-xs px-2 py-1 bg-white text-teal-700 whitespace-nowrap rounded-md hover:bg-teal-600 hover:text-white transition"
            >
                Show All
            </a>
        </div>
    );
};

export default ProductLabel;
