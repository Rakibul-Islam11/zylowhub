import React from "react";
import './app.css';
import axios from "axios";

import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { FormProvider } from "./all-contextApi/FormContext/FormContext";
import AuthContextProvider from "./all-contextApi/auth-context/AuthProviderFirebase";
import AddressContextMain from "./all-contextApi/address-context/AddressContext";

axios.defaults.withCredentials = true;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthContextProvider>
      
        <AddressContextMain>
          <FormProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </FormProvider>
        </AddressContextMain>
      
    </AuthContextProvider>
  </React.StrictMode>
);