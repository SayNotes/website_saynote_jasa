const Button = (props) => {
    const {children, btnClass} = props
    return (
        <button type="button" className={`option-category ${btnClass}`}>
            {children}
        </button>
    );
};

export default Button;