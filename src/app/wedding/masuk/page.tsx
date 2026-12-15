import { LoginForm } from "@/components/wedding/forms";
import { loginAction } from "../actions";

export default function CustomerLogin() {
  return <LoginForm action={loginAction} title="Masuk ke dashboard" />;
}
