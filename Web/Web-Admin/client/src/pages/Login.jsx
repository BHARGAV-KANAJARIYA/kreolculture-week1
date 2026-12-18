import { Navigate, useNavigate } from "react-router-dom";
import api from "../api/api";
import AuthForm from "../components/AuthForm";
import { isLoggedIn, saveToken } from "../utils/auth";

const fields = [
  { name: "email", label: "Admin email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

export default function Login() {
  const navigate = useNavigate();
  if (isLoggedIn()) return <Navigate to="/" replace />;

  const onSubmit = async (values) => {
    const res = await api.post("/auth/login", values);
    saveToken(res.data.token);
    navigate("/", { replace: true });
  };

  return (
    <AuthForm
      title="Admin login"
      fields={fields}
      submitLabel="Login"
      onSubmit={onSubmit}
      footer="Only admin accounts can sign in here."
    />
  );
}
