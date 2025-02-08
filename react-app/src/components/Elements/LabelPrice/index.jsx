const LabelPrice = ({ children, size }) => {
    const formatter = new Intl.NumberFormat('id-ID', {
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    return (
        <h1 className={`text-${size} text-slate-700`}>{formatter.format(children)}</h1>
    );
};

export default LabelPrice;

