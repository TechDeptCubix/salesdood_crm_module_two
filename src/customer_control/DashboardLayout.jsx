import Sidebar from "./Sidebar";
import Header from "./Header";

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="p-6 overflow-y-auto bg-gray-100 flex-1 bg-white-500">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;