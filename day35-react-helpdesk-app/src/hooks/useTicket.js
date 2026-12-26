import { useEffect, useState } from "react";
import api from "../services/api";

function useTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function getTickets() {
    try {
      const response = await api.get("/tickets");
      setTickets(response.data);
      setError("");
    } catch (error) {
      setError("Unable to load tickets");
    }finally{
        setLoading(false)
    }
  }

  useEffect(() => {
    getTickets();
  }, []);

  return{
    tickets, loading, error, getTickets
  };
}

export default useTickets;
