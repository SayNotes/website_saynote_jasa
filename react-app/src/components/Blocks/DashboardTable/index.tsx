import React from "react";

export interface DashboardUser {
  id: number;
  name: string;
  email: string;
  game?: string;
  status: "Active" | "Inactive";
  role: string;
}

const defaultUsers: DashboardUser[] = [
  {
    id: 1,
    name: "Sultan Andara",
    email: "sultan@gmail.com",
    game: "Honkai Star Rail",
    status: "Active",
    role: "VIP",
  },
  {
    id: 2,
    name: "Endministrator",
    email: "endmin@talos.io",
    game: "Arknights: Endfield",
    status: "Active",
    role: "User",
  },
  {
    id: 3,
    name: "Traveler Lumine",
    email: "lumine@teyvat.gg",
    game: "Genshin Impact",
    status: "Active",
    role: "User",
  },
  {
    id: 4,
    name: "Kafka Hunter",
    email: "kafka@stellaron.org",
    game: "Honkai Star Rail",
    status: "Inactive",
    role: "Admin",
  },
];

interface DashboardTableProps {
  users?: DashboardUser[];
  onToggleStatus?: (id: number) => void;
}

const DashboardTable: React.FC<DashboardTableProps> = ({
  users = defaultUsers,
  onToggleStatus,
}) => {
  return (
    <section className="bg-[#111114] p-5 sm:p-6 rounded-xl border border-zinc-800/80 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-poppins-semi text-zinc-100 text-left tracking-tight">
          Pelanggan Terbaru
        </h2>
        <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 tabular-nums">
          {users.length} akun
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm text-zinc-200">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-500">
              <th className="text-left py-2.5 px-2 font-poppins-medium">User</th>
              <th className="text-left py-2.5 px-2 font-poppins-medium">Role</th>
              <th className="text-left py-2.5 px-2 font-poppins-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b border-zinc-800/60 hover:bg-zinc-900/50 transition-colors"
              >
                <td className="py-3 px-2">
                  <p className="font-poppins-medium text-zinc-100">{user.name}</p>
                  <p className="text-[11px] text-zinc-500">
                    {user.game || user.email}
                  </p>
                </td>
                <td className="py-3 px-2 text-zinc-400">{user.role}</td>
                <td className="py-3 px-2">
                  <button
                    type="button"
                    onClick={() => onToggleStatus?.(user.id)}
                    className={`inline-block px-2.5 py-0.5 rounded-sm text-xs border font-poppins-medium transition-colors ${
                      user.status === "Active"
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                        : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                    }`}
                    title="Klik untuk ubah status"
                  >
                    {user.status}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default DashboardTable;
