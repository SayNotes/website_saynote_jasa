import React from "react";
import HomeLayout from "@/components/Layouts/HomeLayout";

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#080b0e] text-zinc-100 relative pb-20 sm:pb-12 overflow-x-clip">
      <HomeLayout />
    </div>
  );
};

export default HomePage;
