import { useState } from "react";
import { useEffect } from "react";
import { getMe, login } from "./api/auth.api";
import "./App.css";

function App() {
  return useEffect(() => {
    (async () => {
      await login({
        email: "mohammadshiplak@gmail.com",
        password: "123456789asd",
      });
      console.log(await getMe());
    })();
  }, []);
}

export default App;
