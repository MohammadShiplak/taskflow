import { Route, Routes } from "react-router";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import { useAuth } from "./hooks/useAuth";

function Home() {
  // temporary, replaced by the dashboard
  const { user, logout } = useAuth();
  return (
    <div className="space-y-3 p-8">
      <h1 className="text-3xl font-bold">TaskFlow</h1>
      <p>{user ? `Signed in as ${user.name}` : "Not signed in"}</p>
      {user && (
        <button
          onClick={logout}
          className="rounded bg-gray-700 px-3 py-1 text-white"
        >
          Log out
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="*"
        element={<h1 className="p-8 text-3xl font-bold">Not found</h1>}
      />
    </Routes>
  );
}
