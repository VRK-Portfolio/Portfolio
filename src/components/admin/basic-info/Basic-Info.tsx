'use client';
import { BasicInfoSchema, BasicInfoFormValues } from "@/@types/BasicInfo.types";
import ImageUpload from "@/block/ui/image-upload/ImageUpload";
import { Button, Card, Fieldset, Form, Input } from "@/components/admin/ui/AdminUI";
import { useBasicInfo, useUpdateBasicInfo } from "@/hooks/useBasicInfo";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

const BasicInfoComponent = () => {
    const { basicInfo } = useBasicInfo();
    const { updateBasicInfo, isLoading, isError, error } = useUpdateBasicInfo();
    const faviconUrl = basicInfo?.favicon_url || ""; 
    const avatarUrl = basicInfo?.avatar_url || ""; 
    const { handleSubmit, register, formState: { errors }, reset, control } = useForm<BasicInfoFormValues>({
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            address: "",
            about_me: "",
            bio: "",
            meta_description: "",
            avatar_url: "",
            favicon_url: "",
            github_url: "",
            linked_in_url: "",
            website_url: ""
        }
    });
    const metaDescription = useWatch({ control, name: "meta_description" }) ?? "";
    const avatar = useWatch({ control, name: "avatar_url" });
    const favicon = useWatch({ control, name: "favicon_url" });

    useEffect(() => {
        if (basicInfo) {
            reset({ ...basicInfo, meta_description: basicInfo.meta_description ?? "" });
        }
    }, [basicInfo, reset]);


    const onSubmit = (data: BasicInfoFormValues) => {
        updateBasicInfo({
            ...data,
            avatar_url: typeof data.avatar_url === "string" || data.avatar_url?.length ? data.avatar_url : avatarUrl,
            favicon_url: typeof data.favicon_url === "string" || data.favicon_url?.length ? data.favicon_url : faviconUrl,
        });
    };
    return (
        <section className="cmp-basic-info">
            <header className="admin-page-heading">
                <div><p className="admin-eyebrow">Portfolio identity</p><h1>Basic Information</h1><p>Shape how visitors discover you and get in touch.</p></div>
            </header>
            <Card>
                <Card.Heading Tag="h2">Profile details</Card.Heading>
                <Card.Body>
                    <Form className="cmp-basic-info__form" onSubmit={handleSubmit(onSubmit)} >
                        {isError && <p role="alert">{error?.message || "Could not save your profile. Please try again."}</p>}
                        {isLoading && <p role="status">Saving profile and uploading images...</p>}
                        <Fieldset disabled={isLoading}>
                        <div className="admin-media-grid">
                            <ImageUpload
                                label="Profile Picture"
                                previewUrl={avatarUrl}
                                file={typeof avatar === "string" ? undefined : avatar?.[0]}
                                {...register("avatar_url", {
                                    required: avatarUrl ? false : "Profile Picture is required"
                                })}
                                error={errors.avatar_url?.message}
                            />
                            <ImageUpload
                                label="Favicon"
                                previewUrl={faviconUrl}
                                file={typeof favicon === "string" ? undefined : favicon?.[0]}
                                {...register("favicon_url", {
                                    required: faviconUrl ? false : "Favicon is required"
                                })}
                                error={errors.favicon_url?.message}
                            />
                        </div>
                        <p className="admin-upload-note">Choose images to preview them. Replacements upload when you save your profile.</p>
                        <div className="grid grid-cols-2 gap-4">

                            <Input
                                label="Name"
                                type="text"
                                {...register("name", {
                                    required: "Name is required"
                                })}
                                error={errors.name?.message}
                            />
                            <Input
                                label="Email"
                                type="email"
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Invalid email address"
                                    }
                                })}
                                error={errors.email?.message}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Phone"
                                type="tel"
                                {...register("phone", {
                                    required: "Phone is required",
                                    minLength: {
                                        value: 10,
                                        message: "Phone must be at least 10 digits"
                                    },
                                    validate: (value) => /^\d+$/.test(value) || "Phone must be a number"
                                })}
                                error={errors.phone?.message}
                            />
                            <Input
                                label="Address"
                                type="text"
                                {...register("address", {
                                    required: "Address is required"
                                })}
                                error={errors.address?.message}
                            />
                        </div>
                        <Input
                            label="About Me"
                            type="text"
                            {...register("about_me", {
                                required: "About Me is required"
                            })}
                            error={errors.about_me?.message}
                        />
                        <Input

                            label="Bio"
                            type="text"
                            {...register("bio", {
                                required: "Bio is required"
                            })}
                            error={errors.bio?.message}
                        />
                        <Input
                            label="SEO Description"
                            aria-label="SEO Description"
                            aria-describedby="seo-description-help"
                            type="text"
                            {...register("meta_description", {
                                validate: value => {
                                    const result = BasicInfoSchema.shape.meta_description.safeParse(value);
                                    return result.success || result.error.issues[0].message;
                                }
                            })}
                            error={errors.meta_description?.message}
                        />
                        <p id="seo-description-help" className="text-sm">
                            {metaDescription.trim().length}/220 characters. Use 150-220 characters for search and social previews.
                            Leave blank to use Bio. This does not change your visible introduction.
                        </p>
                        <Input type="text"
                            label="Website URL"
                            {...register("website_url", {
                                required: "Website URL is required"
                            })}
                            error={errors.website_url?.message}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Input type="text"
                                label="LinkedIn URL"
                                {...register("linked_in_url", {
                                    required: "LinkedIn URL is required"
                                })}
                                error={errors.linked_in_url?.message}
                            />
                            <Input type="text"
                                label="GitHub URL"
                                {...register("github_url", {
                                    required: "GitHub URL is required"
                                })}
                                error={errors.github_url?.message}
                            />
                        </div>
                        <div className="admin-form-actions">
                            <Button type="submit" variant="primary" disabled={isLoading}>{isLoading ? "Saving..." : "Save"}</Button>
                        </div>
                        </Fieldset>
                    </Form>
                </Card.Body>
            </Card>
        </section>
    );
}

export default BasicInfoComponent;
