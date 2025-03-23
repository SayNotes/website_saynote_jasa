const LabelPrice = ({ children, size, classname }) => {
    const numberFormatter = new Intl.NumberFormat('id-ID', {
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    return (
        <h1 className={`text-${size} ${classname}`}>
            {numberFormatter.format(children)}
        </h1>
    );
};

export default LabelPrice;


