const ProductLabel = ({ children, source }) => {
    return (
        <div className="w-full flex justify-between relative font-poppins-regular items-center text-slate-600 my-2">
            <p className="text-xs px-1 bg-sky-50 rounded-lg">{children}</p>
            <div className="bg-slate-400 h-1 w-full rounded-l-lg"></div>
            <a
                href={source}
                className="text-xs px-2 py-1 bg-slate-500 rounded-lg text-nowrap text-slate-50 hover:bg
                    -slate-50"
            >
                Show All
            </a>
        </div>
    );
};

export default ProductLabel;