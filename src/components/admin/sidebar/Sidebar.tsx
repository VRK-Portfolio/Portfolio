'use client';
import { useSkills } from "@/hooks/useSkills";
import { PanelLeftClose, PanelLeftOpen, Award, BookOpen, BriefcaseBusiness, Code, FileUser, LayoutDashboard, Library, MessageCircle, Newspaper } from "lucide-react";
import { Badge, Button } from "@/components/admin/ui/AdminUI";
import { useMemo, useState } from "react";
import { SidebarType } from "../../../@types/Sidebar.types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import './sidebar.css';
import {useCertifications} from "@/hooks/useCertifications";
import { useGetExpericence } from "@/hooks/useExperience";
import { useBlogListing } from "@/hooks/useBlogListing";

const SIDEBAR_MENU: SidebarType[] = [{
    title: "MAIN",
    items: [
        {
            href: "/admin/dashboard",
            icon: LayoutDashboard,
            text: "Dashboard",
        }
    ]
}, {
    title: "Content Management",
    items: [
        {
            href: "/admin/basic-info",
            icon: FileUser,
            text: "Basic Information"
        },
        {
            href: "/admin/skills",
            icon: Code,
            text: "Skills",
            badge: "{{skillsCount}} Skills"
        },
        {
            href: "/admin/certifications",
            icon: Award,
            text: "Certifications",
            badge: "{{certificationCount}} Certs"
        },
        {
            href: "/admin/experience",
            icon: BriefcaseBusiness,
            text: "Experience",
            badge: "Total Exp {{experienceCount}} Yrs"
        },
        {
            href: "/admin/blogs",
            icon: BookOpen,
            text: "Blog Articles",
            badge: "{{blogCount}} Blogs"
        }
    ]
}, {
    title: "Configuration",
    items: [{
        href: "/admin/chat-settings",
        icon: MessageCircle,
        text: "Chatbot Settings",
    }]
}, {
    title: "Planned sections",
    items: [
        {
            href: "/admin/projects",
            icon: BriefcaseBusiness,
            text: "Projects & Works",
            badge: "Coming soon"
        },
        {
            href: "/admin/Whitepapers",
            icon: Newspaper,
            text: "Whitepapers",
            badge: "Coming soon"
        },
        {
            href: "/admin/case-studies",
            icon: Library,
            text: "Case Studies",
            badge: "Coming soon"
        }
    ]
}];

const Sidebar = ({className = ''}: {className?: string}) => {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState<boolean>(false);
    const { skillsCount } = useSkills();
    const {certificationCount} = useCertifications();
    const { totalExperience } = useGetExpericence();

    const { blogCount } = useBlogListing(undefined, true);
    const toggleCollapse = () => {
        setCollapsed(!collapsed);
    };

    const updateBadge = useMemo(() => {
        return SIDEBAR_MENU.map((section) => ({
            ...section,
            items: section.items.map((item) => {
                
                if (item.badge?.includes("{{skillsCount}}")) {
                return { ...item, badge: `${skillsCount} Skills` };
                }

                if(item.badge?.includes("{{certificationCount}}")) {
                    return { ...item, badge: `${certificationCount} Certs` };
                }
                if(item.badge?.includes("{{experienceCount}}")) {
                    return { ...item, badge: `Exper ${totalExperience} Yrs` };
                }
                if(item.badge?.includes("{{blogCount}}")) {
                    return { ...item, badge: `${blogCount} Blogs` };
                }
                return item;
            }),
            }));
    }, [skillsCount, certificationCount, totalExperience, blogCount]);

    return (
        <>
            <aside className={`cmp-sidebar ${collapsed ? 'cmp-sidebar--collapse' : ''} ${className}`}>
                <div className="cmp-sidebar--header">
                    <span className="cmp-sidebar--header-title">Navigation</span>
                    <Button variant="ghost" className="cmp-sidebar--footer-button" size="small" onClick={toggleCollapse} aria-label={collapsed ? "Expand Sidebar" : "Collapse Sidebar"} aria-expanded={!collapsed} aria-controls="admin-navigation">
                        {collapsed ? <PanelLeftOpen size={18} aria-hidden /> : <PanelLeftClose size={18} aria-hidden />}
                    </Button>
                </div>
                <nav id="admin-navigation" aria-label="Admin navigation" className="cmp-sidebar--nav">
                    <ul>
                        {
                            updateBadge.map((section, index) => (
                                <li key={index} className="cmp-sidebar--section">
                                    {section.title !== "MAIN" && <p className="cmp-sidebar--section-title">{section.title}</p>}
                                    <ul>
                                        {section.items.map((item, itemIndex) => (
                                            <li key={itemIndex} className="cmp-sidebar--section-item">
                                                {item.badge === "Coming soon" ? (
                                                    <span className="cmp-sidebar--link cmp-sidebar--link-disabled" aria-label={`${item.text}: coming soon`} title={`${item.text}: coming soon`}>
                                                        <span className="cmp-sidebar--link-content"><item.icon className="cmp-sidebar--link-icon" size="20" /><span className="cmp-sidebar--link-text">{item.text}</span></span>
                                                        <span className="cmp-sidebar--soon">Soon</span>
                                                    </span>
                                                ) : <Link className="cmp-sidebar--link" href={item.href} title={collapsed ? item.text : undefined} aria-label={collapsed ? item.text : undefined} aria-current={pathname === item.href || pathname?.startsWith(`${item.href}/`) ? "page" : undefined}>
                                                    <span className="cmp-sidebar--link-content">
                                                        <item.icon className="cmp-sidebar--link-icon" size="20" />
                                                        <span className="cmp-sidebar--link-text">{item.text}</span>
                                                    </span>
                                                    {
                                                        item.badge && <Badge className="cmp-sidebar--badge">{item.badge}</Badge>
                                                    }
                                                </Link>}
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))
                        }
                    </ul>
                </nav>
                <div className="cmp-sidebar--footer">
                    <span>Content &amp; settings</span>
                </div>
            </aside>
        </>
    )
}

export default Sidebar;
