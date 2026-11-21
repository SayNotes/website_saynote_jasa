import React from "react";

interface FormHeaderProps {
  title: string;
  description: string;
}

const FormHeader: React.FC<FormHeaderProps> = ({ title, description }) => {
  return (
    <div className="text-center mb-7">
      <div className="inline-flex items-center justify-center bg-zinc-900 border border-zinc-800 px-3.5 py-2 rounded-md mb-4">
        <img src="/images/logo.png" alt="Logo" className="h-5 sm:h-6 object-contain" />
      </div>
      <h2 className="text-xl sm:text-2xl font-poppins-semi text-zinc-100">
        {title}
      </h2>
      <p className="text-zinc-400 font-poppins-regular text-xs sm:text-sm mt-1">
        {description}
      </p>
    </div>
  );
};


export default FormHeader;
