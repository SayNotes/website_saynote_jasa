
const data = [
  { id: 1, name: "John Doe", status: "Active", role: "User" },
  { id: 2, name: "Jane Smith", status: "Inactive", role: "Admin" },
  { id: 3, name: "Alice Johnson", status: "Active", role: "User" },
];

const DashboardTable = () => {
  return (
    <section className="bg-[#162238] p-6 rounded-xl border border-[#23344d] shadow-md">
      <h2 className="text-lg font-semibold mb-4 text-white">Recent Users</h2>
      <table className="w-full text-sm text-gray-300">
        <thead>
          <tr className="border-b border-[#23344d]">
            <th className="text-left py-2">Name</th>
            <th className="text-left py-2">Role</th>
            <th className="text-left py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((user) => (
            <tr
              key={user.id}
              className="border-b border-[#23344d] hover:bg-[#1f2e47] transition"
            >
              <td className="py-2">{user.name}</td>
              <td>{user.role}</td>
              <td
                className={`font-semibold ${
                  user.status === "Active"
                    ? "text-[#1aa37a]"
                    : "text-red-500"
                }`}
              >
                {user.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default DashboardTable;
