import React from "react";
import Header from "@/components/Blocks/Header";
import ListItem from "@/components/Blocks/ListItem";

const CartLayout: React.FC = () => {
  return (
    <>
      <Header linked="/home" iconName="home" />
      <ListItem />
    </>
  );
};

export default CartLayout;
