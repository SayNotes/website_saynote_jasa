
const FormHeader = ({ title, description }) => {
  return (
    <div className="text-center mb-12">
      <h2 className="text-xl font-poppins-semi text-blue-600 text-center">{title}</h2>
      <p className="text-slate-200 font-poppins-reguler text-sm mt-2">{description}</p>
    </div>
  );
};

export default FormHeader;
