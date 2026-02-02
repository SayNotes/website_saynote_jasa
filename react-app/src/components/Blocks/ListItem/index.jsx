import { useEffect, useRef, useState } from "react";
import Item from "./Item";
import ItemCheckout from "./ItemCheckout";

const ListItem = () => {
  const containerRef = useRef(null);

  // data nyata di parent supaya penghapusan bisa merapikan list
  const [items, setItems] = useState(
    Array.from({ length: 5 }, (_, i) => ({
      id: i + 1,
      name: `Barang ${i + 1}`,
      price: 10000 * (i + 1),
    }))
  );

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleDelete = (id) => {
    // hapus item dari array — ini memastikan list rapat tanpa bolong
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <div className="flex flex-col items-center w-full h-screen pt-20">
  <div
    ref={containerRef}
    className="w-11/12 columns-1 md:columns-2 gap-2 flex-grow overflow-y-auto rounded-lg pb-8 overflow-x-hidden"
  >
    {items.map((it) => (
      <div key={it.id} className=" mb-2">
        <Item
          id={it.id}
          name={it.name}
          price={100000}
          onDelete={handleDelete}
        />
      </div>
    ))}
  </div>

  <ItemCheckout subTotal={10000} discount={5000} waNumber="628986025862" />
</div>

  );
};

export default ListItem;
