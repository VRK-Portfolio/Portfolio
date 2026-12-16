"use client";

import Image from "next/image";
import { ImagePlus, Upload, X } from "lucide-react";
import { useEffect, useId, useState, type ComponentProps } from "react";
import { imageMimeTypes } from "@/libs/upload-image";
import { Button, Input, Label } from "@heroui/react";
import "./image-upload.css";

type ImageUploadProps = Omit<ComponentProps<"input">, "type" | "value" | "size"> & {
    label: string;
    previewUrl?: string;
    file?: File;
    previewAlt?: string;
    error?: string;
    uploading?: boolean;
    uploadingText?: string;
    wide?: boolean;
    onRemove?: () => void;
};

export default function ImageUpload({
    label, previewUrl = "", file, previewAlt = `${label} preview`, error, uploading = false,
    wide = false, uploadingText = "Uploading image...", onRemove, id, disabled, className = "", ...props
}: ImageUploadProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [preview, setPreview] = useState<{ file: File; url: string }>();
    const [failedFile, setFailedFile] = useState<File>();
    const [failedSource, setFailedSource] = useState("");
    const source = file && preview?.file === file ? preview.url : previewUrl;
    const previewError = file && failedFile === file
        ? "Could not preview this file. Choose the image again."
        : source && failedSource === source ? "Image preview unavailable. Choose a replacement image." : "";
    const message = error || previewError;
    const isDisabled = disabled || uploading;
    const descriptionId = `${inputId}-description`;
    const errorId = `${inputId}-error`;

    useEffect(() => {
        if (!file || !imageMimeTypes.includes(file.type)) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") setPreview({ file, url: reader.result });
        };
        reader.onerror = () => setFailedFile(file);
        reader.readAsDataURL(file);
        return () => {
            if (reader.readyState === FileReader.LOADING) reader.abort();
        };
    }, [file]);

    return (
        <div className={`image-upload ${wide ? "image-upload--wide" : ""} ${className}`} aria-busy={uploading}>
            <Label className="image-upload__label" htmlFor={inputId}>{label}</Label>
            <div className="image-upload__card" data-invalid={!!message} data-disabled={!!isDisabled}>
                <Label className="image-upload__picker" htmlFor={inputId}>
                    <span className="image-upload__preview">
                        {source && failedSource !== source
                            ? <Image src={source} alt={previewAlt} width={480} height={270} unoptimized onError={() => setFailedSource(source)} />
                            : <ImagePlus size={28} aria-hidden="true" />}
                    </span>
                    <span className="image-upload__details">
                        <span className="image-upload__cta"><Upload size={15} aria-hidden="true" />{source || file ? "Replace image" : "Choose image"}</span>
                        <span className="image-upload__filename">{file?.name || (previewUrl ? "Current image" : "Browse your files to upload")}</span>
                        <span id={descriptionId} className="image-upload__hint">
                            SVG, PNG, JPG or WebP{file ? ` - ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(file.size / 1024)} KB` : ""}
                        </span>
                    </span>
                    <Input {...props} id={inputId} type="file" accept={props.accept ?? ".svg,.png,.jpg,.jpeg,.webp"}
                        className="image-upload__input" disabled={isDisabled}
                        aria-label={props["aria-label"] ?? label}
                        aria-invalid={message ? true : props["aria-invalid"]}
                        aria-describedby={[props["aria-describedby"], descriptionId, message ? errorId : undefined].filter(Boolean).join(" ")} />
                </Label>
                {onRemove && source && <Button className="image-upload__action" variant="secondary" type="button" isDisabled={isDisabled}
                    onPress={onRemove} aria-label={`Remove ${label.toLowerCase()}`}><X size={14} aria-hidden="true" />Remove</Button>}
                {uploading && <p className="image-upload__status" role="status">{uploadingText}</p>}
            </div>
            {message && <p id={errorId} className="image-upload__error" role="alert">{message}</p>}
        </div>
    );
}
