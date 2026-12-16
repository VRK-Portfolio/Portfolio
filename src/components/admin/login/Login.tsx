'use client';
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { AuthType } from "@/@types/Auth.types";
import { ArrowRight } from "lucide-react";
import './login.css';
import {  useRouter } from "next/navigation";
import { Button, FieldError, Form, Input, Label, TextField } from "@heroui/react";

const LoginComponent = () => {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AuthType>();
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    
    
    const onSubmit = async (data: AuthType): Promise<void> => {
        setError(null);
        try {
            const response = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                const body: unknown = await response.json();
                setError(typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
                    ? body.error : "Sign-in could not be completed. Please try again.");
                return;
            }
            router.push('/admin/dashboard');
        } catch {
            setError("Sign-in could not be completed. Please check your connection and try again.");
        }
    };
    return (
        <section className="cmp-login" aria-labelledby="login-heading">
                <p className="studio-eyebrow">Private workspace</p>
                <h1 id="login-heading">Sign in<span>.</span></h1>
                <p className="cmp-login__intro">Use your administrator account to continue.</p>
                {error && <p className="cmp-login__error" role="alert">{error}</p>}
                <Form validationBehavior="aria" onSubmit={handleSubmit(onSubmit)} aria-busy={isSubmitting}>
                    <TextField className="cmp-login__field" isInvalid={!!errors.email} validationBehavior="aria">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" autoComplete="username" inputMode="email"
                        aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-email-error" : undefined}
                        {...register('email',
                        {
                            required: "Email is required",
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: "Invalid email address"
                            }
                        }
                    )} placeholder="you@example.com" />
                    {errors.email && <FieldError id="login-email-error" className="cmp-login__error"><span role="alert">{errors.email.message}</span></FieldError>}
                    </TextField>
                    <TextField className="cmp-login__field" isInvalid={!!errors.password} validationBehavior="aria">
                    <Label htmlFor="login-password">Password</Label>
                    <Input id="login-password" type="password" autoComplete="current-password"
                        aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "login-password-error" : undefined}
                        {...register('password', {
                        required: "Password is required",
                        minLength: {
                            value: 8,
                            message: "Password must be at least 8 characters long"
                        },
                    })} placeholder="Enter your password" />
                    {errors.password && <FieldError id="login-password-error" className="cmp-login__error"><span role="alert">{errors.password.message}</span></FieldError>}
                    </TextField>
                    <Button className="studio-button cmp-login__submit" type="submit" isDisabled={isSubmitting}>
                        {isSubmitting ? "Signing in\u2026" : "Sign in"} <ArrowRight size={18} aria-hidden="true" />
                    </Button>
                </Form>
        </section>
    )
}

export default LoginComponent;
