"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import Button from "@/block/ui/button/Button";

const subscribeToTheme = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
};

const getThemeSnapshot = () => document.documentElement.getAttribute("data-theme") === "dark";
const getServerThemeSnapshot = () => false;

export default function ThemeToggle({ className = "" }: { className?: string }) {
    const isDarkTheme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);

    useEffect(() => {
        try {
            const theme = window.localStorage.getItem("theme");
            if (theme === "light" || theme === "dark") {
                document.documentElement.setAttribute("data-theme", theme);
            }
        } catch {
            console.warn("Theme preference could not be loaded from localStorage.");
        }
    }, []);

    const changeTheme = () => {
        const theme = getThemeSnapshot() ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", theme);
        try {
            window.localStorage.setItem("theme", theme);
        } catch {
            console.warn("Theme preference could not be saved to localStorage.");
        }
    };

    return (
        <Button onClick={changeTheme} className={className} variant="ghost" rounded
            aria-label={isDarkTheme ? "Switch to light mode" : "Switch to dark mode"}>
            {isDarkTheme ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
        </Button>
    );
}
