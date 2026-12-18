import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../api/api";
import AuthForm from "../components/AuthForm";
import { isLoggedIn, saveToken } from "../utils/auth";

const fields = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password (min 6 characters)", type: "password", autoComplete: "new-password" },
];

export default function Register() {
  const navigate = useNavigate();
  if (isLoggedIn()) return <Navigate to="/" replace />;

  const onSubmit = async (values) => {
    const res = await api.post("/auth/register", values);
    saveToken(res.data.token);
    navigate("/", { replace: true });
  };

  return (
    <AuthForm
      title="Create account"
      fields={fields}
      submitLabel="Register"
      onSubmit={onSubmit}
      footer={<>Already have an account? <Link to="/login">Login</Link></>}
    />
  );
}
