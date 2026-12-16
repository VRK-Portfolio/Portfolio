'use client';
import { TransitionLink as Link } from "@/components/site/page-transition/PageTransition";
import './Header.css';
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { siteNavigation } from "@/libs/site-navigation";
import ThemeToggle from "./ThemeToggle";

const HeaderComponent = ({ className }: { className?: string }) => {

    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);
    const pathname = usePathname();

    const showHideMenu = () => {
        setIsMenuVisible(!isMenuVisible);
    };
    return (
        <>
            <header className={`cmp-header ${className ?? ''}`} onKeyDown={event => {
                if (event.key === "Escape" && isMenuVisible) {
                    setIsMenuVisible(false);
                    menuButton.current?.focus();
                }
            }}>
                <div className="container flex justify-between items-center">
                    <div className="cmp-header__logo">
                        <Link href="/" onClick={() => setIsMenuVisible(false)}>
                            <span className="cmp-header__monogram" aria-hidden="true">vr<span>.</span></span>
                            <span className="cmp-header__name">Vijay Rameshkumar</span>
                        </Link>
                    </div>
                    <div className="cmp-header__menu">
                        <nav id="primary-navigation" aria-label="Main navigation" className={`cmp-header__nav ${isMenuVisible ? '' : 'hidden'} lg:block`}>
                            <ul>
                                {siteNavigation.map(({ label, href }) => (
                                    <li key={href}>
                                        <Link href={href} onClick={() => setIsMenuVisible(false)}
                                            aria-current={(href === "/" ? pathname === "/" : pathname?.startsWith(href)) ? "page" : undefined}>
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        <ThemeToggle className="cmp-header__theme" />
                    </div>
                    <button ref={menuButton} type="button" className="cmp-header__hamburger lg:hidden" onClick={showHideMenu}
                        aria-expanded={isMenuVisible} aria-controls="primary-navigation">
                        {
                            isMenuVisible ? <>
                                <X className="size-4" aria-hidden="true" />
                                <span className="sr-only">Close Menu</span>
                            </> : <>
                                <Menu className="size-4" aria-hidden="true" />
                                <span className="sr-only">Open Menu</span>
                            </>
                        }

                    </button>
                </div>
            </header>
        </>
    )
}
export default HeaderComponent;
