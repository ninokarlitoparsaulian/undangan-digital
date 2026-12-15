import { PasswordForm } from "@/components/wedding/forms";
import { changePasswordAction } from "../../actions";

export default function AdminChangePassword() {
  return <PasswordForm action={changePasswordAction.bind(null, "ADMIN")} title="Ganti kata sandi admin" />;
}
