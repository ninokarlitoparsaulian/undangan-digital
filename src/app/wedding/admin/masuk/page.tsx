import { LoginForm } from "@/components/wedding/forms";
import { loginAction } from "../../actions";

export default function AdminLogin() {
  return <LoginForm action={loginAction} title="Masuk sebagai admin" />;
}
