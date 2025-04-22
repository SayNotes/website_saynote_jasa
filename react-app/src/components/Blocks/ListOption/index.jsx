import { useState } from "react";

const ListOption = () => {
    // State untuk menyimpan kategori yang dipilih
    const [selected, setSelected] = useState(null);

    // Fungsi untuk menangani klik tombol kategori
    const handleClick = (category) => {
        setSelected(category); // Menyimpan kategori yang diklik sebagai state
    };
    
    const pic1 = "54795ec619ebda94c86d00184861c96f.webp"
    const pic2 = "e52da5a31de788599378924f0e639557.webp"

    return (
        <div className="flex w-full justify-center items-center gap-section">
            {/* Container untuk daftar kategori */}
            <ul className="gap-3 w-11/12 flex flex-row justify-between font-poppins-regular">
                {/* Looping dua kategori menggunakan map */}
                {["Genshin Impact", "Honkai Star Rail"].map((category, index) => (
                    <li key={index} className="flex-grow flex justify-between">
                        <button
                            className={`btn-category px-3 h-10 flex items-center w-full transition duration-300
                                    ${selected === category ? "bg-indigo-700 text-indigo-100"  : "bg-indigo-950 text-indigo-100" }`}
                            onClick={() => handleClick(category)} // Saat tombol diklik, panggil handleClick
                        >
                            {/* Menampilkan gambar kategori berdasarkan index */}
                            <img
                                className={`h-6 w-6 rounded-lg mr-2 transform transition-transform transform-3d duration-300 
                                    ${selected === category ? 
                                    "-translate-y-1 scale-110 rotate-x-180" : "translate-y-0 scale-100 rotate-x-0"}`}
                                src={`../../../../public/images/${index === 0 ? pic1 : pic2}`}
                                alt={category}
                            />
                            {/* Menampilkan nama kategori */}
                            <h1 className="text-xs">{category}</h1>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ListOption;
