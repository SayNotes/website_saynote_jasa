
import {
  HomeIcon,
  UsersIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";

const DashboardSidebar = () => {
  return (
    <aside className="w-64 bg-[#162238] border-r border-[#23344d] p-6">
      <h2 className="text-2xl font-bold mb-8 text-[#1aa37a]">SAYNOTE</h2>
      <nav className="space-y-4">
        <button className="flex items-center space-x-3 w-full text-left hover:bg-[#1f2e47] p-2 rounded-lg transition">
          <HomeIcon className="h-5 w-5 text-[#1aa37a]" />
          <span>Dashboard</span>
        </button>
        <button className="flex items-center space-x-3 w-full text-left hover:bg-[#1f2e47] p-2 rounded-lg transition">
          <UsersIcon className="h-5 w-5 text-[#1aa37a]" />
          <span>Users</span>
        </button>
        <button className="flex items-center space-x-3 w-full text-left hover:bg-[#1f2e47] p-2 rounded-lg transition">
          <Cog6ToothIcon className="h-5 w-5 text-[#1aa37a]" />
          <span>Settings</span>
        </button>
      </nav>
    </aside>
  );
};

export default DashboardSidebar;
