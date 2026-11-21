import React from "react";

interface ButtonFitProps {
  children: React.ReactNode;
  classname?: string;
  type?: "button" | "submit" | "reset";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const ButtonFit: React.FC<ButtonFitProps> = ({
  children,
  classname = "",
  type = "button",
  onClick,
}) => {
  return (
    <button type={type} onClick={onClick} className={classname}>
      {children}
    </button>
  );
};

export default ButtonFit;
