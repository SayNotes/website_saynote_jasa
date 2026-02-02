const ErrorPage = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-2xl font-semibold text-red-600">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 text-gray-700">URL yang kamu tuju tidak tersedia.</p>
    </div>
  );
};

export default ErrorPage;
