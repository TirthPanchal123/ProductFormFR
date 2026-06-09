import React, { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [responseData, setResponseData] = useState(null);
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name, price: parseFloat(price), desc };
    try {
      let res, data;
      if (editingId) {
        res = await fetch(`http://localhost:8000/updateproduct/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        setEditingId(null);
      } else {
        res = await fetch("http://localhost:8000/addproducts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
      }
      console.log("Response from API:", data);
      // refresh product list after successful submit
      await loadProducts();
      // clear form
      setName("");
      setPrice("");
      setDesc("");
    } catch (err) {
      console.error(err);
    }
  };

  // load products on mount
  React.useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProducts = async () => {
    try {
      const res = await fetch("http://localhost:8000/getproducts");
      const data = await res.json();
      if (data && data.products) setProducts(data.products);
    } catch (err) {
      console.error("Failed to load products", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-50 p-6">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Form */}
        <div>
          <h1 className="text-2xl font-bold mb-4">Add Product</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Product Name</label>
            <input
              className="w-full border border-gray-200 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-200"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Price</label>
            <input
              type="number"
              step="0.01"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-200"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-200"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Short description"
              required
            />
          </div>

          <div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded-lg shadow-md transition"
              >
                {editingId ? "Update Product" : "Add Product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName("");
                    setPrice("");
                    setDesc("");
                  }}
                  className="px-4 py-2 bg-gray-200 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
          {/* response JSON hidden on purpose */}
        </div>

        {/* Right Column: Products */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-medium">Products</h2>
          </div>

          <div className="max-h-[60vh] overflow-auto border rounded-lg p-3 bg-gray-50">
            {products.length === 0 ? (
              <div className="text-sm text-gray-500">No products yet.</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {products.map((p) => (
                  <li
                    key={p.id}
                    className={`p-3 bg-white rounded-lg shadow-sm flex justify-between items-start hover:shadow-md transition ${editingId === p.id ? 'ring-2 ring-cyan-300 bg-cyan-50' : ''}`}
                  >
                    <div>
                      <div className="font-semibold text-gray-800">{p.name} <span className="text-sm text-gray-500">— ₹{p.price}</span></div>
                      {editingId === p.id && <div className="text-xs text-cyan-600 mt-1">Editing...</div>}
                      <div className="text-gray-600 mt-1">{p.desc}</div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <button onClick={() => handleEdit(p)} className="px-3 py-1 bg-yellow-300 rounded text-xs">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="px-3 py-1 bg-red-500 text-white rounded text-xs">Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  async function handleDelete(id) {
    try {
      const res = await fetch(`http://localhost:8000/deleteproduct/${id}`, { method: "DELETE" });
      const data = await res.json();
      console.log("Delete response:", data);
      await loadProducts();
    } catch (err) {
      console.error("Delete failed", err);
    }
  }

  function handleEdit(p) {
    setEditingId(p.id);
    setName(p.name);
    setPrice(p.price);
    setDesc(p.desc);
  }
}

export default App;
