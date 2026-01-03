import React, { useEffect, useState } from "react";

const BudgetCreationPopup = () => {
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [options, setOptions] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch dropdown list from API
  useEffect(() => {
    fetch("/api/get-budget-categories") // replace with your API
      .then((res) => res.json())
      .then((data) => setOptions(data))
      .catch((err) => console.error(err));
  }, []);

  // 🔹 Filter dropdown options
  const filteredOptions = options.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // 🔹 Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      date,
      amount,
      categoryId: selectedOption,
    };

    try {
      const res = await fetch("/api/save-budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Budget saved successfully");
        setDate("");
        setAmount("");
        setSelectedOption("");
        setSearch("");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 400, backgroundColor:"#ffffff" }}>
      {/* Date Picker */}
      <div>
        <label>Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      {/* Budget Amount */}
      <div>
        <label>Budget Amount</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>

      {/* Searchable Dropdown */}
      <div>
        <label>Category</label>
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={selectedOption}
          onChange={(e) => setSelectedOption(e.target.value)}
          required
        >
          <option value="">Select</option>
          {filteredOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {/* Submit */}
      <button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Submit"}
      </button>
    </form>
  );
};

export default BudgetCreationPopup;
