"use client";

import { Button as HeroButton, Card as HeroCard, Chip, ErrorMessage, Input as HeroInput, Label, Modal as HeroModal } from "@heroui/react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { X } from "lucide-react";
import type { ButtonProps } from "@/block/ui/button/Button";
import type { InputType } from "@/@types/Input.types";
import type { BadgeProps } from "@/block/ui/badge/Badge";
import type { CardBodyProps, CardHeadingProps, CardProps } from "@/block/ui/card/Card";

export { Checkbox, Fieldset, Form, Label, ProgressBar, Switch, TextArea } from "@heroui/react";
export { default as Select } from "@/block/ui/select/Select";

type AdminButtonProps = Omit<ComponentProps<typeof HeroButton>, "variant" | "size" | "children"> &
    Pick<ButtonProps, "variant" | "size" | "children" | "outline" | "rounded" | "disabled">;
const buttonSizes = { small: "sm", medium: "md", large: "lg" } as const;

export function Button({ children, variant = "primary", outline, size = "medium", disabled, fullWidth, rounded, className = "", type = "button", ...props }: AdminButtonProps) {
    const heroVariant = variant === "danger" ? (outline ? "danger-soft" : "danger")
        : outline ? "secondary" : variant;
    return (
        <HeroButton {...props} type={type} variant={heroVariant} size={buttonSizes[size]}
            isDisabled={disabled} fullWidth={fullWidth} className={`admin-button ${rounded ? "rounded-full" : ""} ${className}`}>
            {children}
        </HeroButton>
    );
}

export function Input({ label, error, className = "", register, id, ...props }: InputType) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const describedBy = [props["aria-describedby"], error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
    return (
        <div className={`admin-field ${className}`}>
            {label && <Label htmlFor={inputId} className="admin-field__label">{label}</Label>}
            <HeroInput {...register} {...props} id={inputId} fullWidth
                aria-invalid={error ? true : props["aria-invalid"]} aria-describedby={describedBy} />
            {error && <ErrorMessage id={errorId} className="admin-field__error"><span role="alert">{error}</span></ErrorMessage>}
        </div>
    );
}

export function Badge({ children, close, onClose, className = "" }: BadgeProps) {
    return (
        <Chip size="sm" variant="soft" className={className}>
            {children}
            {close && <HeroButton type="button" isIconOnly size="sm" variant="ghost" className="admin-chip-close" aria-label="Close" onPress={onClose}><X size={12} /></HeroButton>}
        </Chip>
    );
}

function CardHeading({ children, className = "", Tag = "h1" }: CardHeadingProps) {
    return <HeroCard.Header><Tag className={`admin-card__heading ${className}`}>{children}</Tag></HeroCard.Header>;
}

function CardBody({ children, className = "" }: CardBodyProps) {
    return <HeroCard.Content className={className}>{children}</HeroCard.Content>;
}

function CardFooter({ children, className = "" }: CardBodyProps) {
    return <HeroCard.Footer className={`admin-card__footer ${className}`}>{children}</HeroCard.Footer>;
}

export function Card({ children, className = "", Tag = "div" }: CardProps) {
    return <HeroCard render={props => <Tag {...props} />} className={`admin-card ${className}`}>{children}</HeroCard>;
}
Card.Heading = CardHeading;
Card.Body = CardBody;
Card.Footer = CardFooter;

export function Modal({ children, title, isOpen = false, onClose }: {
    children?: ReactNode; title?: string; isOpen?: boolean; onClose?: () => void; className?: string;
}) {
    return (
        <HeroModal.Backdrop isOpen={isOpen} isDismissable={false} onOpenChange={open => { if (!open) onClose?.(); }}>
            <HeroModal.Container size="lg" scroll="inside">
                <HeroModal.Dialog className="admin-dialog">
                    <HeroModal.CloseTrigger aria-label="Close dialog" />
                    <HeroModal.Header>
                        <p className="admin-eyebrow">Content editor</p>
                        <HeroModal.Heading className="admin-dialog-title">{title}</HeroModal.Heading>
                    </HeroModal.Header>
                    <HeroModal.Body>{children}</HeroModal.Body>
                </HeroModal.Dialog>
            </HeroModal.Container>
        </HeroModal.Backdrop>
    );
}
