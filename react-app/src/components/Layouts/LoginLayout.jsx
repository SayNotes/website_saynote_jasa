import FormHeader from "../Blocks/FormHeader";
import FormLogin from "../Blocks/FormLogin";

const LoginLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <FormHeader title="Sign In" description="Login to continue to your account" />
        <FormLogin />
      </div>
    </div>
  );
}
export default LoginLayout;
