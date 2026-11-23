import React from "react";
import { Sparkle as Sparkles } from "@phosphor-icons/react/dist/ssr";

interface TitleProps {
  children: React.ReactNode;
}

const Title: React.FC<TitleProps> = ({ children }) => {
  return (
    <div className="flex gap-2.5 items-center">
      <div className="p-1.5 rounded-sm bg-blue-500/10 border border-blue-500/30">
        <Sparkles className="h-4 w-4 text-blue-400" />
      </div>
      <h2 className="title-product">{children}</h2>
    </div>
  );
};

export default Title;
