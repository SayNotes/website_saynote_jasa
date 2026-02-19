const InputField = ({ id, type = "text", placeholder, value, onChange }) => {
  return (
    <div className="flex w-full">
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className=" w-full bg-slate-800 text-sm border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-slate-500 p-3 rounded"
      />
    </div>
  );
};

export default InputField;
