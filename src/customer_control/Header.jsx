const Header = () => {
    return (
      <header className="bg-white px-6 py-4 shadow flex justify-between items-center">
        <h1 className="text-xl font-semibold">Cubix Customer Control</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600">Admin</span>
          <img
            src="https://i.pravatar.cc/40"
            alt="avatar"
            className="rounded-full w-10 h-10"
          />
        </div>
      </header>
    );
  };
  
  export default Header;