const ProductLabel = ({ children, source }) => {
    return (
        <div className="w-full flex items-center justify-between relative font-poppins-regular text-indigo-100 bg-indigo-950 border border-indigo-800 rounded-md  mb-3">
            <p className="text-xs font-medium ml-2">{children}</p>
            <a
                href={source}
                className="text-xs py-2 px-4 text-slate-50 bg-indigo-700 whitespace-nowrap rounded-r-md hover:bg-indigo-600 hover:text-white transition"
            >
                Show All
            </a>
        </div>
    );
};

export default ProductLabel;
