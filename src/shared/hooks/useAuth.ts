// src/shared/hooks/useAuth.ts
import { useContext } from "react";
// import { AuthContext } from "../components/AuthProvider";
import { AuthContext } from "../components/AuthProvider";
export const useAuth = () => useContext(AuthContext);
