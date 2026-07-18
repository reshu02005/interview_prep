"use client";

import { signOut } from "@/lib/actions/auth.action";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const LogoutButton = () => {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push("/sign-in");
  };

  return (
    <Button
      className="btn-secondary !min-h-12 px-8 text-base"
      onClick={handleLogout}
    >
      Logout
    </Button>
  );
};

export default LogoutButton;
