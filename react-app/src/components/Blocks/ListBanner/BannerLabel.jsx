import { ChevronLeftIcon, ChevronRightIcon, PhotoIcon } from "@heroicons/react/24/solid";

const BannerLabel = ({ label }) => {
    return (
        <div className="flex mt-1 justify-between w-full text-teal-700 gap-2">
            <ChevronLeftIcon className="h-8 fill-teal-700 bg-teal-100 p-2" />

            <div className="flex gap-2 items-center bg-teal-100 w-full justify-center px-3">
                <PhotoIcon className="h-4 fill-teal-700 bg-teal-100 " />
                <p className="text-xs">{label}</p>
            </div>

            <ChevronRightIcon className="h-8 fill-teal-700 bg-teal-100 p-2" />
        </div>
    );
};

export default BannerLabel;


