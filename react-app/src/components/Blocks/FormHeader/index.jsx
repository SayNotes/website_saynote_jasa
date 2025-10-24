import LabelText from "../../Elements/LabelText";

const FormHeader = () => {
  return (
    <div className="text-center mb-6">
      <LabelText>Welcome Back 👋</LabelText>
      <p className="text-slate-400 text-sm mt-2">Login to continue to your account</p>
    </div>
  );
};

export default FormHeader;
