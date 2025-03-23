const LabelName = (props) => {
    const { children, size } = props;
    return (
        <h1 className={`text-${size} font-poppins-regular my-1 text-left trancute text-slate-50`}>{children}</h1>
    );
}

export default LabelName;
