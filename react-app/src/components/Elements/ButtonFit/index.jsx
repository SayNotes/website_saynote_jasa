const ButtonFit = ({ children, classname, type="button" }) => {
    return (
        <button type={type} className={classname}>
            {children}
        </button>
    );
};

export default ButtonFit;
