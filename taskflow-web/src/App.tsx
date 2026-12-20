import { useState } from "react";
import { useEffect } from "react";
import { getMe, login } from "./api/auth.api";
import "./App.css";

function App() {
  return useEffect(() => {
    (async () => {
      await login({ email: "you@example.com", password: "your-password" });
      console.log(await getMe());
    })();
  }, []);
}

export default App;
