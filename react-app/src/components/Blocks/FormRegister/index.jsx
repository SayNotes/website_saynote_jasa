import { useState } from "react";
import InputField from "../../Elements/InputField";
import ButtonFit from "../../Elements/ButtonFit";
import { Link } from "react-router-dom";
import { UserCircleIcon, KeyIcon } from "@heroicons/react/24/solid";

const FormRegister = () => {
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
      className="bg-slate-900 p-8 rounded-xl shadow-md w-full max-w-md mx-auto"
    >
      <div className="gap-4 flex flex-col w-full">
        <div className="flex gap-4 items-center">
          <UserCircleIcon className="h-6 w-6 text-slate-600" />
          <InputField
            id="text"
            type="text"
            placeholder="Enter Username"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="flex gap-4 items-center">
          <UserCircleIcon className="h-6 w-6 text-slate-600" />
          <InputField
            id="email"
            type="email"
            placeholder="Enter Email"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="flex gap-4 w-full items-center">
          <KeyIcon className="h-6 w-6 text-slate-600" />
          <InputField
            id="password"
            type="password"
            placeholder="Enter Password"
            value={form.password}
            onChange={handleChange}
          />
        </div>
      </div>



      <div className="mt-12 flex justify-between gap-2">
        <Link to="/login" className="w-full">
          <ButtonFit
            type="submit"
            classname="p-2 w-full text-sm bg-slate-200 text-slate-900 font-poppins-semi rounded"
          >
            Sign In
          </ButtonFit>
        </Link>

        <ButtonFit
          type="submit"
          classname="p-2 w-full text-sm bg-blue-800 text-slate-200 font-poppins-semi rounded"
        >
          Sign Up
        </ButtonFit>
      </div>
    </form>
  );
};

export default FormRegister;
