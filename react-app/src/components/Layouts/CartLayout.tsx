import React from "react";
import Header from "@/components/Blocks/Header";
import ListItem from "@/components/Blocks/ListItem";
import Footer from "@/components/Blocks/Footer";

const CartLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />
      <div className="flex-1">
        <ListItem />
      </div>
      <Footer />
    </div>
  );
};

export default CartLayout;
