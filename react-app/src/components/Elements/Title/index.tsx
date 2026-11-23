import React from "react";

interface TitleProps {
  children: React.ReactNode;
}

const Title: React.FC<TitleProps> = ({ children }) => {
  return (
    <h1 className="text-xl sm:text-2xl font-poppins-semi tracking-tight text-zinc-100 leading-tight">
      {children}
    </h1>
  );
};

export default Title;
