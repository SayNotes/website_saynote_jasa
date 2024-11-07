const LabelPrice = ({ children }) => {
    const price = new Intl.NumberFormat('id-ID', {
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });


    return (
        <div className="flex items-center gap-1">
            <h1 className="text-xs px-1 bg-amber-100 rounded-lg">Rp</h1>
            <h1 className="text-xs text-slate-700">{price.format(children)}</h1>
        </div>
    );
};

export default LabelPrice;

