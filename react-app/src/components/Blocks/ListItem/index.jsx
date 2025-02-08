import Item from "./Item";
import ItemCheckout from "./ItemCheckout";

import { ShoppingBagIcon } from "@heroicons/react/24/solid";


const ListItem = () => {
    console.log("ListItem component rendered!");
    return (
        <div className="flex flex-col items-center w-full h-screen pt-16">
            <div className="w-11/12 grid grid-cols-1 md:grid-cols-2 gap-2 flex-grow overflow-y-auto rounded-lg pb-8">
                {Array.from({ length: 13 }, (_, i) => (
                    <Item key={i} />
                ))}
            </div>
            <ShoppingBagIcon className="h-10 text-slate-100" />
            <ItemCheckout />
        </div>
    );
};

export default ListItem;

