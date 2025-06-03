import { PhotoIcon } from "@heroicons/react/24/solid";

const Title = ({ children }) => {
    return (
        <div className="flex gap-1 items-center">
            <PhotoIcon className="h-4 text-slate-50" />
            <h1 className="title-product">{children}</h1>
        </div>
    );
};

export default Title;
