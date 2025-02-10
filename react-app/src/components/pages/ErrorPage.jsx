import { useRouteError } from "react-router-dom";
import HeaderReap from "../Blocks/Header";

const ErrorPage = () => {
    const error = useRouteError();
    return (
        <>
            {/* <HeaderReap /> */}
            <div className="flex flex-col items-center justify-center h-screen font-poppins-regular ">
                <img className="h-80 sm:h-full absolute -z-10" style={{ maskImage: "linear-gradient(to top, rgba(0,0,0,0) 8%, rgba(0,0,0,1) 70%)" }} src="../../../public/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png" alt="picture" />
                <div className="flex flex-col w-10/12 bg-white rounded-lg shadow-lg justify-center items-center px-2 py-4 mt-4 gap-3 animate-fadeRepeat">
                    <h1 className="text-sm bg-gradient-to-r from-red-100 via-red-500 to-red-100 rounded-full px-8 font-poppins-semi text-white mt-1">Oops!?</h1>
                    <p className="text-xs">Wah, ada yang tidak beres nih. Maaf ya!</p>
                    <p className="text-xs">
                        Halaman yang anda cari : <span className="text-red-600 font-poppins-semi">{error.statusText || error.message}</span>
                    </p>
                </div>
            </div>
        </>
    );
};


export default ErrorPage;
