'use client';

import LoginComponent from "@/components/admin/login/Login";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ThemeToggle from "@/components/site/header/ThemeToggle";
import './login-screen.css';

const LoginScreen = () => {
    return (
        <div className="cmp-login-page studio-shell">
            <header className="studio-auth__header">
                <Link href="/" className="studio-auth__brand" aria-label="Vijay Rameshkumar home">
                    <span className="studio-auth__mark" aria-hidden="true">vr<span>.</span></span>
                    <span>Vijay Rameshkumar</span>
                </Link>
                <ThemeToggle className="studio-auth__theme" />
            </header>
            <div className="studio-auth__content">
                <div className="studio-auth__intro">
                    <p className="studio-eyebrow">Portfolio / Admin</p>
                    <p className="studio-auth__statement">Content<br /><em>workspace.</em></p>
                    <p>Manage your professional profile, experience, skills, certifications, and writing.</p>
                    <Link href="/" className="studio-text-link"><ArrowLeft size={16} aria-hidden="true" /> Back to portfolio</Link>
                </div>
                <LoginComponent />
            </div>
            <footer className="studio-auth__footer">
                <span>Professional profile & technical writing</span>
                <span>Private access</span>
            </footer>
        </div>
    );
};

export default LoginScreen;