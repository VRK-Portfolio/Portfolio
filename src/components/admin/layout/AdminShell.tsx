"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dropdown } from "@heroui/react";
import { Award, BookOpen, BriefcaseBusiness, ChevronRight, Code, ExternalLink, FileUser, Layers2, LayoutDashboard, MessageCircle, MoreHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import Sidebar from "@/components/admin/sidebar/Sidebar";
import LogoutButton from "./LogoutButton";

const pageTitles: Record<string, string> = {
    dashboard: "Overview",
    "basic-info": "Basic information",
    skills: "Skills",
    certifications: "Certifications",
    experience: "Experience",
    blogs: "Blog articles",
    "chat-settings": "Chatbot settings",
};

const mobileLinks = [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/skills", label: "Skills", icon: Code },
    { href: "/admin/experience", label: "Experience", icon: BriefcaseBusiness },
    { href: "/admin/blogs", label: "Articles", icon: BookOpen },
];
const moreLinks = [
    { href: "/admin/basic-info", label: "Basic Information", icon: FileUser },
    { href: "/admin/certifications", label: "Certifications", icon: Award },
    { href: "/admin/chat-settings", label: "Chatbot Settings", icon: MessageCircle },
];

export default function AdminShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const isBlogEditor = pathname?.startsWith("/admin/blogs/") ?? false;
    const title = isBlogEditor ? pathname?.endsWith("/new") ? "New article" : "Edit article" : pageTitles[pathname?.split("/").at(-1) ?? ""] ?? "Workspace";
    return (
        <div className="admin-shell">
            <header className="admin-topbar">
                <Link href="/admin/dashboard" className="admin-brand" aria-label="Portfolio admin home">
                    <span className="admin-brand-mark">VRK</span>
                    <span><strong>Portfolio<span className="admin-brand-divider">/</span><span className="admin-brand-console">Console</span></strong><small>Content management</small></span>
                </Link>
                <div className="admin-topbar-actions">
                    <span className="admin-workspace-label"><Layers2 size={14} aria-hidden />Personal workspace</span>
                    <Link href="/" target="_blank" rel="noopener noreferrer" className="button button--secondary button--sm admin-preview-link">View portfolio<ExternalLink size={14} aria-hidden /></Link>
                    <Link href="/admin/basic-info" className="admin-account" aria-label="Edit profile"><span className="admin-account-avatar"><FileUser size={17} aria-hidden /></span><span>Administrator<small>Manage profile</small></span></Link>
                    <LogoutButton />
                </div>
            </header>
            <div className="admin-frame">
                <Sidebar />
                <div className="admin-workspace">
                    <main id="admin-main" className="admin-main">
                        <nav aria-label="Breadcrumb" className="admin-breadcrumb"><Link href="/admin/dashboard">Workspace</Link><ChevronRight size={12} aria-hidden />{isBlogEditor && <><Link href="/admin/blogs">Blog articles</Link><ChevronRight size={12} aria-hidden /></>}<span aria-current="page">{title}</span></nav>
                        {children}
                    </main>
                    <footer className="admin-workspace-footer"><span>Portfolio administration</span><Link href="/" target="_blank" rel="noopener noreferrer">Open public site<ExternalLink size={12} aria-hidden /></Link></footer>
                </div>
            </div>
            <nav className="admin-mobile-nav" aria-label="Mobile navigation">
                {mobileLinks.map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href || pathname?.startsWith(`${item.href}/`) ? "page" : undefined}>
                    <span className="admin-mobile-nav-icon"><item.icon size={20} aria-hidden /></span>{item.label}
                </Link>)}
                <Dropdown>
                    <Dropdown.Trigger className={`admin-mobile-more ${moreLinks.some(item => item.href === pathname) ? "admin-mobile-more--active" : ""}`} aria-label="More sections">
                        <span className="admin-mobile-nav-icon"><MoreHorizontal size={20} aria-hidden /></span>More
                    </Dropdown.Trigger>
                    <Dropdown.Popover placement="top end" className="admin-mobile-menu">
                        <Dropdown.Menu aria-label="More admin sections" selectionMode="single" selectedKeys={moreLinks.filter(item => item.href === pathname).map(item => item.href)}>
                            {moreLinks.map(item => <Dropdown.Item key={item.href} id={item.href} href={item.href} textValue={item.label}>
                                <item.icon size={18} aria-hidden />{item.label}<Dropdown.ItemIndicator />
                            </Dropdown.Item>)}
                        </Dropdown.Menu>
                    </Dropdown.Popover>
                </Dropdown>
            </nav>
        </div>
    );
}
