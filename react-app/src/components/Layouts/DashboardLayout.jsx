import DashboardSidebar from "../Blocks/DashboardSidebar";
import DashboardNavbar from "../Blocks/DashboardNavbar";
import DashboardStats from "../Blocks/DashboardStats";
import DashboardTable from "../Blocks/DashboardTable";
import DashboardChart from "../Blocks/DashboardChart";

const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#0e1a2b] text-white">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Navbar */}
        <DashboardNavbar />

        {/* Content */}
        <main className="p-6 space-y-6">
          <DashboardStats />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <DashboardChart className="lg:col-span-2" />
            <DashboardTable />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
