import { Link } from "react-router-dom";

const ListOption = () => {
    const options = [
        {
            imgSrc: "../../../../public/images/54795ec619ebda94c86d00184861c96f.webp",
            altText: "Genshin Impact",
            label: "Genshin Impact",
            link: "#"
        },
        {
            imgSrc: "../../../../public/images/e52da5a31de788599378924f0e639557.webp",
            altText: "Honkai Star Rail",
            label: "Honkai Star Rail",
            link: "#"
        }
    ];

    return (
        <div className="flex w-full justify-center items-center mt-4">
            <ul className="gap-2 w-11/12 flex flex-row justify-between">
                {options.map((option, index) => (
                    <li key={index}>
                        
                        <Link to={option.link} className="flex items-center gap-2 p-2 rounded-lg bg-teal-100 text-teal-700 hover:bg-teal-700 hover:text-teal-100">
                            <img
                                className="h-4"
                                src={option.imgSrc}
                                alt={option.altText}
                            />
                            <h1 className="text-xs font-poppins-regular">
                                {option.label}
                            </h1>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ListOption;

