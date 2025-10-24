
import { BellIcon, UserCircleIcon } from "@heroicons/react/24/outline";

const DashboardNavbar = () => {
  return (
    <header className="bg-[#162238] border-b border-[#23344d] p-4 flex justify-between items-center">
      <h1 className="text-xl font-semibold text-white">Dashboard Overview</h1>
      <div className="flex items-center space-x-4">
        <BellIcon className="h-6 w-6 text-[#1aa37a] cursor-pointer hover:scale-110 transition" />
        <div className="flex items-center space-x-2">
          <UserCircleIcon className="h-7 w-7 text-[#1aa37a]" />
          <span className="font-medium">Admin</span>
        </div>
      </div>
    </header>
  );
};

export default DashboardNavbar;
