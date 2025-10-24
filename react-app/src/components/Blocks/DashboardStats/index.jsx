
const stats = [
  { label: "Users", value: "1,240" },
  { label: "Orders", value: "312" },
  { label: "Revenue", value: "Rp 12.340.000" },
  { label: "Growth", value: "+15%" },
];

const DashboardStats = () => {
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {stats.map((item, i) => (
        <div
          key={i}
          className="bg-[#162238] border border-[#23344d] shadow-md p-4 rounded-xl text-center"
        >
          <h3 className="text-gray-400 text-sm">{item.label}</h3>
          <p className="text-2xl font-bold mt-1 text-[#1aa37a]">
            {item.value}
          </p>
        </div>
      ))}
    </section>
  );
};

export default DashboardStats;
