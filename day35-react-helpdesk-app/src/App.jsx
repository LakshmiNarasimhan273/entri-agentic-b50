import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Tickets from "./pages/Tickets";
import AddTicket from "./pages/AddTicket";
import TicketDetails from "./pages/TicketDetails";

function App() {

  return (
    <>
      <Navbar />

      <div className="container py-4">

        <Routes>

          <Route path="/dashboard" element={<Tickets />} />

          <Route path="/add-ticket" element={<AddTicket />} />

          <Route
            path="/tickets/:id"
            element={<TicketDetails />}
          />

        </Routes>

      </div>
    </>
  );
}

export default App;