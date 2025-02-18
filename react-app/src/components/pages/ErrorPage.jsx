import { useRouteError } from "react-router-dom";

const ErrorPage = () => {
    const error = useRouteError();
    return (
        <div className="flex flex-col items-center justify-center h-screen font-poppins-regular bg-gradient-to-t from-transparent to-gray-100">
            <img
                className="h-80 sm:h-full absolute -z-10"
                src="../../../public/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png"
                alt="picture"
            />
            <div className="border flex flex-col w-10/12 bg-white rounded-lg shadow-lg justify-center items-center px-2 py-4 mt-4 gap-3">
                <h1 className="text-sm bg-gradient-to-r from-red-100 via-red-500 to-red-100 rounded-full px-8 font-poppins-semi text-white mt-1">
                    Oops!?
                </h1>
                <p className="text-xs">
                    Waduh, ada yang tidak beres nih
                </p>
                <p className="text-xs">
                    Kode Kesalahan:{" "}
                    <span className="text-red-600 font-poppins-semi">
                        {error.status || "Unknown"}
                    </span>
                </p>
                <p className="text-xs">
                    Detail Kesalahan:{" "}
                    <span className="text-red-600 font-poppins-semi">
                        {error.statusText || error.message}
                    </span>
                </p>
            </div>
        </div>
    );
};

export default ErrorPage;
