import { BrowserRouter, Routes, Route, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaTrash, FaEdit } from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/* ================= LOGIN ================= */

function Login({ setAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) return alert(data.message);

      localStorage.setItem("token", data.token);
      setAuth(true);
      navigate("/");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow w-80">
        <h2 className="text-xl mb-4">Login</h2>

        <input placeholder="Email" className="w-full p-2 mb-2 border"
          onChange={(e)=>setEmail(e.target.value)} />

        <input type="password" placeholder="Password" className="w-full p-2 mb-2 border"
          onChange={(e)=>setPassword(e.target.value)} />

        <button onClick={login} className="w-full bg-indigo-500 text-white p-2">
          Login
        </button>

        <p className="text-sm mt-2">
          No account? <NavLink to="/signup" className="text-blue-500">Signup</NavLink>
        </p>
      </div>
    </div>
  );
}

/* ================= SIGNUP ================= */

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const signup = async () => {
    await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ name, email, password }),
    });

    alert("User created!");
    navigate("/login");
  };

  return (
    <div className="h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow w-80">
        <h2 className="text-xl mb-4">Signup</h2>

        <input placeholder="Name" className="w-full p-2 mb-2 border"
          onChange={(e)=>setName(e.target.value)} />

        <input placeholder="Email" className="w-full p-2 mb-2 border"
          onChange={(e)=>setEmail(e.target.value)} />

        <input type="password" placeholder="Password" className="w-full p-2 mb-2 border"
          onChange={(e)=>setPassword(e.target.value)} />

        <button onClick={signup} className="w-full bg-green-500 text-white p-2">
          Signup
        </button>
      </div>
    </div>
  );
}

/* ================= DASHBOARD ================= */

function Dashboard({ setAuth }) {
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("");
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [data, setData] = useState({ finance: 0 });

  const token = localStorage.getItem("token");

  // ✅ FIXED: function first
  const fetchTransactions = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/transactions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Fetch failed");

      const result = await res.json();
      setTransactions(result);

      let total = 0;
      result.forEach((t) => {
        total += t.type === "income" ? t.amount : -t.amount;
      });

      setData({ finance: total });

    } catch (err) {
      console.log("Fetch error:", err.message);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const addTransaction = async () => {
    if (!amount || !category) return;

    const body = JSON.stringify({
      amount: Number(amount),
      type,
      category,
    });

    try {
      if (editId) {
        await fetch(`http://localhost:5000/api/transactions/${editId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body,
        });
        setEditId(null);
      } else {
        await fetch("http://localhost:5000/api/transactions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body,
        });
      }

      setAmount("");
      setCategory("");
      fetchTransactions();

    } catch (err) {
      console.log("Add error:", err);
    }
  };

  const deleteTransaction = async (id) => {
    await fetch(`http://localhost:5000/api/transactions/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchTransactions();
  };

  const editTransaction = (t) => {
    setAmount(t.amount);
    setType(t.type);
    setCategory(t.category);
    setEditId(t._id);
  };

  const categories = ["All", ...new Set(transactions.map(t => t.category))];

  const filteredTransactions =
    filter === "All"
      ? transactions
      : transactions.filter(t => t.category === filter);

  return (
    <div className="p-6 space-y-6">

      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Dashboard ₹{data.finance}</h1>

        <button onClick={()=>{
          localStorage.removeItem("token");
          setAuth(false);
        }} className="bg-red-500 text-white px-3 py-1 rounded">
          Logout
        </button>
      </div>

      <select value={filter} onChange={(e)=>setFilter(e.target.value)}>
        {categories.map((c,i)=>(
          <option key={i} value={c}>{c}</option>
        ))}
      </select>

      <div className="grid md:grid-cols-4 gap-3">
        <input value={amount} onChange={(e)=>setAmount(e.target.value)} placeholder="Amount"/>

        <select value={type} onChange={(e)=>setType(e.target.value)}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <input value={category} onChange={(e)=>setCategory(e.target.value)} placeholder="Category"/>

        <button onClick={addTransaction}>
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {filteredTransactions.map(t=>(
        <div key={t._id} className="flex justify-between border p-2">
          <span>{t.category}</span>
          <span>{t.amount}</span>
          <button onClick={()=>editTransaction(t)}><FaEdit/></button>
          <button onClick={()=>deleteTransaction(t._id)}><FaTrash/></button>
        </div>
      ))}

    </div>
  );
}

/* ================= APP ================= */

function App() {
  const [auth, setAuth] = useState(!!localStorage.getItem("token"));

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login setAuth={setAuth} />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={auth ? <Dashboard setAuth={setAuth}/> : <Login setAuth={setAuth}/>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;