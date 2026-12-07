import React from "react";
import ReactDOM from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";
import "./mobile.css";
import { theme } from "../theme";
import ApplicantApp from "./ApplicantApp";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MantineProvider theme={theme} forceColorScheme="light">
      <ApplicantApp />
    </MantineProvider>
  </React.StrictMode>
);
