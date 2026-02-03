import { useEffect, useState, useRef } from "react";

export default function App() {
  const [currencies, setCurrencies] = useState([]);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("BDT");
  const [fromVal, setFromVal] = useState("1");
  const [toVal, setToVal] = useState("");
  const [activeInput, setActiveInput] = useState("from"); // Track which input user is editing

  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

  // Fetch available currencies once
  useEffect(() => {
    fetch(`${API_BASE}/currencies`)
      .then((r) => r.json())
      .then(setCurrencies);
  }, []);

  // Convert function - converts value in activeInput direction
  const convert = (value, dir, fromCurrency, toCurrency) => {
    if (!value || isNaN(value)) {
      dir === "from" ? setToVal("") : setFromVal("");
      return;
    }
    fetch(`${API_BASE}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        dir === "from"
          ? { from_currency: fromCurrency, to_currency: toCurrency, amount: value }
          : { from_currency: toCurrency, to_currency: fromCurrency, amount: value }
      ),
    })
      .then((r) => r.json())
      .then((data) => {
        if (dir === "from") {
          setToVal(data.result.toString());
        } else {
          setFromVal(data.result.toString());
        }
      });
  };

  // Whenever inputs or currency changes, trigger conversion based on active input
  useEffect(() => {
    if (activeInput === "from") {
      convert(fromVal, "from", from, to);
    } else {
      convert(toVal, "to", from, to);
    }
  }, [fromVal, toVal, from, to]);

  return (
    <div className="card">
      <h2>💱 Currency Converter</h2>

      <div className="row">
        <input
          type="number"
          value={fromVal}
          onFocus={() => setActiveInput("from")}
          onChange={(e) => {
            setActiveInput("from");
            setFromVal(e.target.value);
          }}
          placeholder="Amount"
        />
        <select
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
          }}
        >
          {currencies.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="row">
        <input
          type="number"
          value={toVal}
          onFocus={() => setActiveInput("to")}
          onChange={(e) => {
            setActiveInput("to");
            setToVal(e.target.value);
          }}
          placeholder="Amount"
        />
        <select
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
          }}
        >
          {currencies.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
