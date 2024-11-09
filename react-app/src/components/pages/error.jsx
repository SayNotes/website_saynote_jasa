import { useRouteError } from "react-router-dom";

const ErrorPage = () => {
    const error = useRouteError();
    return (
        <div className="flex flex-col items-center justify-center h-screen font-poppins-regular">
            <img className="max-w-28 animate-fadeRepeat" src="../../../public/stiker/sticker_1.png" alt="picture" />
            <h1 className="text-lg font-poppins-semi text-red-600 mt-1">Oops!?</h1>
            <p className="text-sm text-center w-3/4 mt-1 text-slate-500">Mohon maaf, terjadi kesalahan yang tidak terduga.</p>
            <p className="text-center text-slate-500 text-xs mt-2">
                Halaman yang anda cari : <i className="text-red-600">{error.statusText || error.message}</i>
            </p>
        </div>
    )
}

export default ErrorPage;