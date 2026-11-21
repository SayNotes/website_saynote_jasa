import React from "react";

interface LabelTextProps {
  children: React.ReactNode;
}

const LabelText: React.FC<LabelTextProps> = ({ children }) => {
  return (
    <h2 className="text-xl font-poppins-semi text-zinc-100 text-center">
      {children}
    </h2>
  );
};

export default LabelText;
