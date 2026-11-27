import { Suspense } from "react";
import { Preloader } from "../Preloader";
import { SignInForm } from "./SignInForm";

export default function SignInPage() {
  return (
    <Suspense fallback={<Preloader />}>
      <SignInForm />
    </Suspense>
  );
}
