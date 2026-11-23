import React from "react";

interface TitleProps {
  children: React.ReactNode;
}

const Title: React.FC<TitleProps> = ({ children }) => {
  return (
    <h2 className="text-base sm:text-lg font-poppins-semi tracking-tight text-zinc-100">
      {children}
    </h2>
  );
};

export default Title;
