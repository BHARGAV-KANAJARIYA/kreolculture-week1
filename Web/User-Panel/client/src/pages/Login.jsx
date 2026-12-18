import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../api/api";
import AuthForm from "../components/AuthForm";
import { isLoggedIn, saveToken } from "../utils/auth";

const fields = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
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
      title="Login"
      fields={fields}
      submitLabel="Login"
      onSubmit={onSubmit}
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    />
  );
}
