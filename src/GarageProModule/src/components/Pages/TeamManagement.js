import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Users,
  UserCog,
} from "lucide-react";

const ROLES = [
  "Supervisor",
  "Mechanic",
  "Technician",
  "Senior Technician",
  "Diagnostic Technician",
  "Bodyshop Technician",
  "Helper",
  "Store Keeper",
  "Assistant",
  "Service Advisor",
  "Service Manager",
  "Workshop Supervisor",
  "Quality Controller",
  "Parts Coordinator",
  "Receptionist",
];

const DUMMY_EMPLOYEES = [
  { EmpId: "EMP001", Name: "Raghu", JobTitle: "Mechanic", Department: "Service Bay", Email: "raghu@garage.com", Phone: "+971 50 123 4567", Role: "Mechanic" },
  { EmpId: "EMP002", Name: "Suresh", JobTitle: "Supervisor", Department: "Service Bay", Email: "suresh@garage.com", Phone: "+971 50 234 5678", Role: "Supervisor" },
  { EmpId: "EMP003", Name: "Maria", JobTitle: "Diagnostic Technician", Department: "Diagnostics", Email: "maria@garage.com", Phone: "+971 50 345 6789", Role: "Diagnostic Technician" },
  { EmpId: "EMP004", Name: "Ahmed Khan", JobTitle: "Service Manager", Department: "Management", Email: "ahmed@garage.com", Phone: "+971 50 456 7890", Role: "Service Manager" },
  { EmpId: "EMP005", Name: "Fatima Alavi", JobTitle: "Parts Coordinator", Department: "Parts", Email: "fatima@garage.com", Phone: "+971 50 567 8901", Role: "Parts Coordinator" },
  { EmpId: "EMP006", Name: "John", JobTitle: "Store Keeper", Department: "Store", Email: "john@garage.com", Phone: "+971 50 678 9012", Role: "Store Keeper" },
  { EmpId: "EMP007", Name: "Priya", JobTitle: "Assistant", Department: "Service Bay", Email: "priya@garage.com", Phone: "+971 50 789 0123", Role: "Assistant" },
  { EmpId: "EMP008", Name: "Omar Hassan", JobTitle: "Senior Technician", Department: "Service Bay", Email: "omar@garage.com", Phone: "+971 50 890 1234", Role: "Senior Technician" },
  { EmpId: "EMP009", Name: "Lakshmi", JobTitle: "Receptionist", Department: "Front Desk", Email: "lakshmi@garage.com", Phone: "+971 50 901 2345", Role: "Receptionist" },
  { EmpId: "EMP010", Name: "Carlos", JobTitle: "Bodyshop Technician", Department: "Body Shop", Email: "carlos@garage.com", Phone: "+971 50 012 3456", Role: "Bodyshop Technician" },
  { EmpId: "EMP011", Name: "David Smith", JobTitle: "Mechanic", Department: "Service Bay", Email: "david@garage.com", Phone: "+971 52 123 4567", Role: "Mechanic" },
  { EmpId: "EMP012", Name: "Aisha Begum", JobTitle: "Quality Controller", Department: "Quality", Email: "aisha@garage.com", Phone: "+971 52 234 5678", Role: "Quality Controller" },
];

const DUMMY_TEAMS = [
  {
    id: 1,
    name: "Service Bay A",
    owner: "Suresh",
    members: [
      { employeeId: "EMP001", name: "Raghu", designation: "Mechanic", role: "Mechanic", status: "Active" },
      { employeeId: "EMP002", name: "Suresh", designation: "Supervisor", role: "Supervisor", status: "Active" },
      { employeeId: "EMP008", name: "Omar Hassan", designation: "Senior Technician", role: "Senior Technician", status: "Active" },
      { employeeId: "EMP011", name: "David Smith", designation: "Mechanic", role: "Mechanic", status: "Active" },
    ],
  },
  {
    id: 2,
    name: "Parts Department",
    owner: "Fatima Alavi",
    members: [
      { employeeId: "EMP005", name: "Fatima Alavi", designation: "Parts Coordinator", role: "Parts Coordinator", status: "Active" },
      { employeeId: "EMP006", name: "John", designation: "Store Keeper", role: "Store Keeper", status: "Active" },
      { employeeId: "EMP007", name: "Priya", designation: "Assistant", role: "Assistant", status: "Active" },
    ],
  },
  {
    id: 3,
    name: "Diagnostics & Quality",
    owner: "Maria",
    members: [
      { employeeId: "EMP003", name: "Maria", designation: "Diagnostic Technician", role: "Diagnostic Technician", status: "Active" },
      { employeeId: "EMP012", name: "Aisha Begum", designation: "Quality Controller", role: "Quality Controller", status: "Active" },
    ],
  },
  {
    id: 4,
    name: "Body Shop",
    owner: "Carlos",
    members: [
      { employeeId: "EMP010", name: "Carlos", designation: "Bodyshop Technician", role: "Bodyshop Technician", status: "Active" },
    ],
  },
];

const TeamManagement = () => {
  const [activeTab, setActiveTab] = useState("teams");
  const [teams, setTeams] = useState(DUMMY_TEAMS);
  const [employees, setEmployees] = useState(DUMMY_EMPLOYEES);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingMember, setPendingMember] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    owner: "",
    members: [],
  });

  const [employeeForm, setEmployeeForm] = useState({
    EmpId: "",
    Name: "",
    Email: "",
    Phone: "",
    Role: "",
    JobTitle: "",
    Department: "",
  });

  const openAddTeam = () => {
    setMode("team");
    setEditingItem(null);
    setFormData({ name: "", owner: "", members: [] });
    setIsOpen(true);
  };

  const openEditTeam = (team) => {
    setMode("team");
    setEditingItem(team);
    setFormData({ ...team });
    setIsOpen(true);
  };

  const openAddEmployee = () => {
    setMode("employee");
    setEditingItem(null);
    setEmployeeForm({
      EmpId: `EMP${String(employees.length + 1).padStart(3, '0')}`,
      Name: "",
      Email: "",
      Phone: "",
      Role: "",
      JobTitle: "",
      Department: "",
    });
    setIsOpen(true);
  };

  const openEditEmployee = (emp) => {
    setMode("employee");
    setEditingItem(emp);
    setEmployeeForm({ ...emp });
    setIsOpen(true);
  };

  const saveTeam = () => {
    if (!formData.name || !formData.owner) return;
    
    setTeams((prev) => {
      if (editingItem) {
        return prev.map((t) =>
          t.id === editingItem.id ? { ...t, ...formData } : t
        );
      }
      return [...prev, { id: Date.now(), ...formData }];
    });
    setIsOpen(false);
  };

  const saveEmployee = () => {
    if (!employeeForm.Name || !employeeForm.Role) {
      alert("Please fill in Name and Role fields");
      return;
    }

    setEmployees((prev) => {
      if (editingItem) {
        return prev.map((emp) =>
          emp.EmpId === editingItem.EmpId ? { ...employeeForm } : emp
        );
      }
      return [
        ...prev,
        {
          ...employeeForm,
          EmpId: employeeForm.EmpId || `EMP${String(prev.length + 1).padStart(3, '0')}`,
        },
      ];
    });
    setIsOpen(false);
  };

  const deleteTeam = (id) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
    setDeleteConfirm(null);
  };

  const deleteEmployee = (empId) => {
    setEmployees((prev) => prev.filter((emp) => emp.EmpId !== empId));
    setDeleteConfirm(null);
  };

  const confirmDelete = (item, type) => {
    setDeleteConfirm({ item, type });
  };

  const toggleMember = (user) => {
    setFormData((prev) => {
      const existing = prev.members.find((m) => m.employeeId === user.EmpId);
      if (existing) {
        return {
          ...prev,
          members: prev.members.filter((m) => m.employeeId !== user.EmpId),
        };
      }
      if (editingItem) {
        const isInCurrentTeam = editingItem.members.some(
          (m) => m.employeeId === user.EmpId
        );
        if (isInCurrentTeam) {
          setPendingMember(user);
          setShowConfirmDialog(true);
          return prev;
        }
      }
      return {
        ...prev,
        members: [
          ...prev.members,
          {
            employeeId: user.EmpId,
            name: user.Name,
            designation: user.JobTitle || "Employee",
            role: "Member",
            status: "Active",
          },
        ],
      };
    });
  };

  const addMemberToTeam = (user) => {
    setFormData((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        {
          employeeId: user.EmpId,
          name: user.Name,
          designation: user.JobTitle || "Employee",
          role: "Member",
          status: "Active",
        },
      ],
    }));
  };

  const confirmAddDuplicate = () => {
    if (pendingMember) {
      addMemberToTeam(pendingMember);
      setShowConfirmDialog(false);
      setPendingMember(null);
    }
  };

  const updateRole = (employeeId, newRole) => {
    setFormData((prev) => ({
      ...prev,
      members: prev.members.map((member) =>
        member.employeeId === employeeId
          ? { ...member, role: newRole }
          : member
      ),
    }));
  };

  const filteredTeams = teams.filter((team) => {
    const q = search.toLowerCase();
    return (
      team.name.toLowerCase().includes(q) ||
      team.owner.toLowerCase().includes(q) ||
      team.members.some((m) => m.name.toLowerCase().includes(q))
    );
  });

  const filteredEmployees = employees.filter((emp) => {
    const q = search.toLowerCase();
    const name = (emp.Name || "").toLowerCase();
    const role = (emp.Role || emp.JobTitle || "").toLowerCase();
    return name.includes(q) || role.includes(q);
  });

  const resolveField = (obj, ...keys) => {
    for (const key of keys) {
      if (obj[key] !== undefined && obj[key] !== null && obj[key] !== "") return obj[key];
    }
    return "";
  };

  const userOptions = employees.map((emp) => ({
    EmpId: resolveField(emp, "EmpId", "empid", "EMPID", "employeeId", "EmployeeId", "EMP_CODE"),
    Name: resolveField(emp, "Name", "name", "USERNAME", "username", "EmployeeName", "EMPLOYEENAME", "employee_name"),
    JobTitle: resolveField(emp, "JobTitle", "jobtitle", "JOBTITLE", "Role", "role", "ROLE", "Designation", "designation") || "Employee",
    Department: resolveField(emp, "Department", "department", "DEPARTMENT", "Dept", "dept", "DEPT") || "-",
  })).filter((u) => u.EmpId && u.Name);

  return (
    <div className="mx-auto max-w-7xl font-sans text-slate-800">
      <div className="px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
            Team Management
          </h1>
          <p className="text-xs text-slate-500">
            Manage teams, employees, and their roles
          </p>
        </div>
      </div>

      <div className="px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab("teams")}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === "teams"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Users className="inline h-3.5 w-3.5 mr-1.5" />
                Teams
              </button>
              <button
                onClick={() => setActiveTab("employees")}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === "employees"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <UserCog className="inline h-3.5 w-3.5 mr-1.5" />
                Employees
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-56 rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>
              <button
                onClick={activeTab === "teams" ? openAddTeam : openAddEmployee}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm hover:shadow-indigo-500/20 transition-all"
              >
                <Plus size={14} />
                {activeTab === "teams" ? "Create Team" : "Add Employee"}
              </button>
            </div>
          </div>

          {activeTab === "teams" ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredTeams.map((team) => (
                <div
                  key={team.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">{team.name}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Owner: {team.owner}
                      </p>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-100 text-indigo-700">
                      {team.members.length} Members
                    </span>
                  </div>
                  <div className="space-y-1.5 mb-3">
                    {team.members.map((member) => (
                      <div
                        key={member.employeeId || member.name}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5"
                      >
                        <span className="text-xs font-medium text-slate-700">
                          {member.name}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                          {member.role}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => openEditTeam(team)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => confirmDelete(team, "team")}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {filteredTeams.length === 0 && (
                <p className="col-span-full text-center text-xs text-slate-400 py-8">
                  No teams found. Create your first team to get started.
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-3 font-semibold text-slate-500">Employee</th>
                    <th className="text-left py-3 px-3 font-semibold text-slate-500">Contact</th>
                    <th className="text-left py-3 px-3 font-semibold text-slate-500">Role</th>
                    <th className="text-right py-3 px-3 font-semibold text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.length > 0 ? (
                    filteredEmployees.map((emp, idx) => (
                      <tr key={emp.EmpId || idx} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
                              {(emp.Name || "?")
                                .split(" ")
                                .map((w) => w[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-slate-800">
                                {emp.Name || "N/A"}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                ID: {emp.EmpId || "-"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <p className="text-slate-600">{emp.Email || "-"}</p>
                          <p className="text-[10px] text-slate-400">{emp.Phone || ""}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                            {emp.Role || emp.JobTitle || "Employee"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEditEmployee(emp)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => confirmDelete(emp, "employee")}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-8">
                        <p className="text-xs text-slate-400">
                          No employees found. Click "Add Employee" to create one.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                <svg className="h-5 w-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-slate-800 mb-1">Member Already Exists</h3>
              <p className="text-xs text-slate-500 mb-4">
                {pendingMember?.Name} is already a member of this team. Add anyway?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => { setShowConfirmDialog(false); setPendingMember(null); }}
                  className="flex-1 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAddDuplicate}
                  className="flex-1 px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
                >
                  Add Anyway
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800 mb-1">Confirm Delete</h3>
              <p className="text-xs text-slate-500 mb-4">
                {deleteConfirm.type === "team"
                  ? `Delete team "${deleteConfirm.item.name}"? This will remove all members from the team.`
                  : `Delete employee "${deleteConfirm.item.Name}"?`}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (deleteConfirm.type === "team") {
                      deleteTeam(deleteConfirm.item.id);
                    } else {
                      deleteEmployee(deleteConfirm.item.EmpId);
                    }
                  }}
                  className="flex-1 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team/Employee Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">
                  {mode === "team"
                    ? editingItem ? "Edit Team" : "Create Team"
                    : editingItem ? "Edit Employee" : "Add Employee"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {mode === "team"
                    ? "Manage team members and assign responsibilities"
                    : "Add a new employee to the garage"}
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto max-h-[65vh] p-5">
              {mode === "team" ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Team Name *</label>
                      <input
                        placeholder="Enter team name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Team Manager *</label>
                      <select
                        value={formData.owner}
                        onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      >
                        <option value="">Select Manager</option>
                        {userOptions.map((u) => (
                          <option key={u.EmpId} value={u.Name}>
                            {u.Name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-700">Team Members</h3>
                        <p className="text-[10px] text-slate-400">Select employees and assign roles</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-100 text-indigo-700">
                        {formData.members.length} Selected
                      </span>
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-2">
                      {userOptions.map((user) => {
                        const selected = formData.members.find(
                          (m) => m.employeeId === user.EmpId
                        );
                        return (
                          <div
                            key={user.EmpId}
                            className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                              selected
                                ? "border-indigo-300 bg-indigo-50"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={!!selected}
                              onChange={() => toggleMember(user)}
                              className="h-4 w-4 accent-indigo-600"
                            />
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700 shrink-0">
                              {user?.Name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-slate-800 truncate">
                                {user.Name}
                                <span className="ml-1.5 text-[10px] text-slate-400">({user.EmpId})</span>
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {user.JobTitle} • {user.Department}
                              </p>
                            </div>
                            {selected && (
                              <select
                                value={selected.role}
                                onChange={(e) => updateRole(user.EmpId, e.target.value)}
                                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-[10px] outline-none focus:border-indigo-500"
                              >
                                {ROLES.map((role) => (
                                  <option key={role} value={role}>{role}</option>
                                ))}
                              </select>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Employee ID</label>
                      <input
                        placeholder="Auto-generated"
                        value={employeeForm.EmpId}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, EmpId: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                        disabled
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                      <input
                        placeholder="Enter full name"
                        value={employeeForm.Name}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, Name: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                      <input
                        type="email"
                        placeholder="Enter email"
                        value={employeeForm.Email}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, Email: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone</label>
                      <input
                        placeholder="Enter phone number"
                        value={employeeForm.Phone}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, Phone: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Role *</label>
                      <select
                        value={employeeForm.Role}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, Role: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      >
                        <option value="">Select Role</option>
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department</label>
                      <input
                        placeholder="Enter department"
                        value={employeeForm.Department}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, Department: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 p-5 border-t border-slate-200">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={mode === "team" ? saveTeam : saveEmployee}
                disabled={
                  mode === "team"
                    ? (!formData.name || !formData.owner)
                    : (!employeeForm.Name || !employeeForm.Role)
                }
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm hover:shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {mode === "team"
                  ? editingItem ? "Update Team" : "Create Team"
                  : editingItem ? "Update Employee" : "Add Employee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;