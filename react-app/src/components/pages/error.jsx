import { useRouteError } from "react-router-dom";

const ErrorPage = () => {
    const error = useRouteError();
    return (
        <div className="flex flex-col items-center justify-center h-screen font-poppins-regular">
            <img className="max-w-28 animate-fadeRepeat" src="../../../public/images/image.png" alt="picture" />
            <h1 className="text-lg font-poppins-semi text-red-600 mt-1">Oops!?</h1>
            <p className="text-xs text-center w-3/4 mt-1 text-slate-500">Mohon maaf, terjadi kesalahan yang tidak terduga.</p>
            <p className="text-center text-xs mt-2">
                <i>{error.statusText || error.message}</i>
            </p>
        </div>
    )
}

export default ErrorPage;