import { ChevronLeftIcon, ChevronRightIcon, PhotoIcon } from "@heroicons/react/24/solid";

export default function Banner() {
    return (
        <section className="w-full justify-center items-center flex flex-col pt-16 poppins-regular">
            <div className="w-11/12 mt-2">
                <div className="w-full aspect-video bg-teal-700 rounded-md"></div>
                <div className="flex mt-1 justify-between w-full text-teal-700 gap-2">

                    <ChevronLeftIcon className="h-8 fill-teal-700 bg-teal-100 p-2" />

                    <div className="flex gap-2 items-center bg-teal-100 w-full justify-center px-3">
                        <PhotoIcon className="h-4 fill-teal-700 bg-teal-100 " />
                        <p className="text-xs">Lorem ipsum dolor sit amet</p>
                    </div>

                    <ChevronRightIcon className="h-8 fill-teal-700 bg-teal-100 p-2" />


                </div>
            </div>
        </section>
    );
}
