import { Link } from "react-router-dom";

const ListOption = () => (
    <div className="flex w-full justify-center items-center mt-4">
        <ul className="gap-2 w-11/12 flex flex-row justify-between">
            <li className="flex-grow">
                <Link to="#" className="flex items-center gap-2 p-2 rounded-lg bg-white shadow-md hover:shadow-lg w-full">
                    <img
                        className="h-6 w-6 rounded-lg"
                        src="../../../../public/images/54795ec619ebda94c86d00184861c96f.webp"
                        alt="Genshin Impact"
                    />
                    <h1 className="text-xs font-poppins-regular">
                        Genshin Impact
                    </h1>
                </Link>
            </li>
            <li className="flex-grow">
                <Link to="#" className="flex items-center gap-2 p-2 rounded-lg bg-teal-100 shadow-md hover:shadow-lg w-full">
                    <img
                        className="h-6 w-6 rounded-lg"
                        src="../../../../public/images/e52da5a31de788599378924f0e639557.webp"
                        alt="Honkai Star Rail"
                    />
                    <h1 className="text-xs font-poppins-regular">
                        Honkai Star Rail
                    </h1>
                </Link>
            </li>
        </ul>
    </div>
);

export default ListOption;

