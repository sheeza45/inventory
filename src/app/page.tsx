"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function InventoryDashboard() {
  // Initial items
  const [items, setItems] = useState([
    { id: 1, name: "Steel Rods", stock: 50, category: "Raw Material" },
    { id: 2, name: "Copper Wires", stock: 8, category: "Raw Material" },
    { id: 3, name: "Finished Bolts", stock: 120, category: "Finished Goods" },
    { id: 4, name: "Nuts", stock: 5, category: "Finished Goods" },
    { id: 5, name: "Plastic Sheets", stock: 80, category: "Packaging" },
  ]);

  const [newItem, setNewItem] = useState({ name: "", stock: "", category: "" });
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [dark, setDark] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  // Add new item
  const addItem = () => {
    if (!newItem.name || !newItem.stock || !newItem.category) return;
    const newEntry = {
      id: items.length + 1,
      name: newItem.name,
      stock: parseInt(newItem.stock),
      category: newItem.category,
    };
    setItems([...items, newEntry]);
    setLogs([`Added ${newEntry.name} (${newEntry.stock})`, ...logs]);
    setNewItem({ name: "", stock: "", category: "" });
  };

  // Export CSV
  const exportCSV = () => {
    const header = "ID,Name,Stock,Category\n";
    const rows = items.map((i) => `${i.id},${i.name},${i.stock},${i.category}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "inventory_report.csv";
    link.click();
  };

  // Filter + Sort
  const filteredItems = items
    .filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.stock - b.stock : b.stock - a.stock));

  // Chart data
  const barData = items.map((i) => ({ name: i.name, stock: i.stock }));
  const pieData = Object.entries(
    items.reduce((acc: any, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {})
  ).map(([key, value]) => ({ name: key, value }));

  const lineData = [
    { day: "Mon", stock: 100 },
    { day: "Tue", stock: 140 },
    { day: "Wed", stock: 90 },
    { day: "Thu", stock: 180 },
    { day: "Fri", stock: 160 },
  ];

  const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#6366f1"];

  return (
    <main className={`${dark ? "bg-gray-900 text-white" : "bg-gray-100 text-black"} p-8 min-h-screen`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">📦 Warehouse Inventory Dashboard</h1>
        <button
          onClick={() => setDark(!dark)}
          className="px-4 py-2 bg-gray-700 text-white rounded-lg"
        >
          {dark ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2>Total Items</h2>
          <p className="text-2xl font-bold text-blue-600">{items.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2>Low Stock (&lt; 10)</h2>
          <p className="text-2xl font-bold text-red-500">
            {items.filter((i) => i.stock < 10).length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2>Categories</h2>
          <p className="text-2xl font-bold text-green-600">
            {[...new Set(items.map((i) => i.category))].length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2>Last Update</h2>
          <p className="text-lg">{logs[0] || "No activity yet"}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow col-span-2">
          <h2 className="text-xl font-semibold mb-4">📊 Stock Levels</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <XAxis dataKey="name" stroke={dark ? "white" : "black"} />
              <YAxis stroke={dark ? "white" : "black"} />
              <Tooltip />
              <Bar dataKey="stock" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold mb-4">📈 Categories</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} outerRadius={100} dataKey="value" label>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">📉 Weekly Stock Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" stroke={dark ? "white" : "black"} />
            <YAxis stroke={dark ? "white" : "black"} />
            <Tooltip />
            <Line type="monotone" dataKey="stock" stroke="#22c55e" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Add New Item */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">➕ Add New Item</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Item Name"
            className="border p-2 rounded text-black"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          />
          <input
            type="number"
            placeholder="Stock"
            className="border p-2 rounded text-black"
            value={newItem.stock}
            onChange={(e) => setNewItem({ ...newItem, stock: e.target.value })}
          />
          <input
            type="text"
            placeholder="Category"
            className="border p-2 rounded text-black"
            value={newItem.category}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
          />
        </div>
        <button
          onClick={addItem}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Add Item
        </button>
        <button
          onClick={exportCSV}
          className="mt-4 ml-4 px-4 py-2 bg-green-600 text-white rounded-lg"
        >
          📤 Export CSV
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">📋 Inventory List</h2>
        <div className="flex justify-between mb-4">
          <input
            type="text"
            placeholder="🔍 Search item..."
            className="border p-2 rounded text-black"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={() => setSortAsc(!sortAsc)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg"
          >
            Sort by Stock {sortAsc ? "⬆️" : "⬇️"}
          </button>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-200 text-left dark:bg-gray-700">
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Item Name</th>
              <th className="p-2 border">Stock</th>
              <th className="p-2 border">Category</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-600">
                <td className="p-2 border">{item.id}</td>
                <td className="p-2 border">{item.name}</td>
                <td
                  className={`p-2 border font-bold ${
                    item.stock < 10 ? "text-red-500" : "text-green-600"
                  }`}
                >
                  {item.stock}
                </td>
                <td className="p-2 border">{item.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Activity Logs */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">📝 Recent Activity</h2>
        <ul className="list-disc pl-6">
          {logs.length === 0 && <li>No recent activity</li>}
          {logs.map((log, idx) => (
            <li key={idx}>{log}</li>
          ))}
        </ul>
      </div>
    </main>
  );
}
