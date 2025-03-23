const ButtonFit = ({ children, classname }) => {

    // Mapping all Tailwind CSS colors
    // const variantClasses = {
    //     teal: 'bg-teal-100 text-teal-700',
    //     off: 'bg-slate-200 text-slate-700',
    // };

    // const selectedClasses = variantClasses[variants] || variantClasses.off;
    
    return (
        <button type="button" className={`${classname}`}>
            {children}
        </button>
    );
};

export default ButtonFit;