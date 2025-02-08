const ProductLabel = ({ children, source }) => {
    return (
        <div className="w-full flex justify-between relative font-poppins-regular items-center text-teal-700 bg-teal-100 my-2  rounded-lg">
            <p className="text-xs px-2 rounded-lg p-1 ml-2">{children}</p>
            <a
                href={source}
                className="text-xs px-2 bg-slate-50 text-nowrap p-1 hover:text-teal-100"
            >
                Show All
            </a>
        </div>
    );
};

export default ProductLabel;