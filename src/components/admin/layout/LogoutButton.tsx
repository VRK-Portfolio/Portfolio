"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "@/components/admin/ui/AdminUI";

export default function LogoutButton() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const logout = async () => {
        setPending(true);
        setError(null);
        try {
            const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
            if (!response.ok) throw new Error("Unable to log out. Please try again.");
            await queryClient.cancelQueries();
            queryClient.clear();
            router.replace("/login");
            router.refresh();
        } catch {
            setError("Unable to log out. Check your connection and try again.");
            setPending(false);
        }
    };

    return (
        <div className="admin-logout">
            <Button variant="ghost" size="small" className="admin-logout-button" onPress={logout} disabled={pending} aria-label={pending ? "Logging out" : "Log out"} aria-busy={pending}>
                {pending ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : <LogOut size={16} aria-hidden />}
                <span>{pending ? "Logging out..." : "Log out"}</span>
            </Button>
            {error && <p role="alert" className="admin-logout-error">{error}</p>}
        </div>
    );
}
