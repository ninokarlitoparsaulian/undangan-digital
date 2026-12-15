import { PasswordForm } from "@/components/wedding/forms";
import { changePasswordAction } from "../../actions";

export default function CustomerChangePassword() {
  return <PasswordForm action={changePasswordAction.bind(null, "CUSTOMER")} title="Ganti kata sandi" />;
}
