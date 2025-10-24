import FormHeader from "../Blocks/FormHeader";
import FormLogin from "../Blocks/FormLogin";

const LoginLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="w-full max-w-md">
        <FormHeader />
        <FormLogin />
      </div>
    </div>
  );
}
export default LoginLayout;
