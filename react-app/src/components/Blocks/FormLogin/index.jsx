import { useState } from "react";
import InputField from "../../Elements/InputField";
import ButtonFit from "../../Elements/ButtonFit";



const FormLogin = () => {
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.email === "sultan@gmail.com" && form.password === "12345") {
      window.location.href = "/dashboard";
    }
    console.log("Login:", form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 p-6 sm:p-8 rounded-xl shadow-md w-full max-w-md mx-auto"
    >
      <div className="space-y-4">
        <InputField
          id="email"
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
        />
        <InputField
          id="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
        />
      </div>
      <div className="mt-6">
        <ButtonFit type="submit" className={"p-4 bg-lime-600"}>Login</ButtonFit>
      </div>
    </form>
  );
};

export default FormLogin;
