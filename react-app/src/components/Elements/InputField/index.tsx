import React from "react";

interface InputFieldProps {
  id: string;
  type?: string;
  placeholder?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputField: React.FC<InputFieldProps> = ({
  id,
  type = "text",
  placeholder,
  value,
  onChange,
}) => {
  return (
    <div className="flex w-full">
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full bg-zinc-950 text-sm border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 px-3.5 py-2.5 rounded-md transition-colors"
      />
    </div>
  );
};

export default InputField;
