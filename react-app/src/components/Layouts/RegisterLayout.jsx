import FormHeader from "../Blocks/FormHeader";
import FormRegister from "../Blocks/FormRegister";

const RegisterLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <FormHeader title="Sign Up" description="Create a new account" />
        <FormRegister />
      </div>
    </div>
  );
}
export default RegisterLayout;
