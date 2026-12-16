'use client';

import { useEffect, useId, useState } from "react";
import { Button, Input, Label, Popover, Tooltip } from "@heroui/react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { ChainedCommands } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";
import { uploadImageFile } from "@/libs/upload-image";
import ImageUpload from "@/block/ui/image-upload/ImageUpload";
import Select from "@/block/ui/select/Select";
import {
    Bold, Code, CodeXml, CornerDownLeft, ImagePlus, Italic, List, ListOrdered,
    Minus, Pilcrow, Quote, Redo2, Strikethrough, Table2, Trash2, Underline, Undo2,
} from "lucide-react";
import './rich-text-editor.css';

const headings = [1, 2, 3, 4, 5, 6] as const;
const tableActions: { label: string; command: (chain: ChainedCommands) => ChainedCommands }[] = [
    { label: 'Add row above', command: chain => chain.addRowBefore() },
    { label: 'Add row below', command: chain => chain.addRowAfter() },
    { label: 'Add column left', command: chain => chain.addColumnBefore() },
    { label: 'Add column right', command: chain => chain.addColumnAfter() },
    { label: 'Delete row', command: chain => chain.deleteRow() },
    { label: 'Delete column', command: chain => chain.deleteColumn() },
    { label: 'Toggle header row', command: chain => chain.toggleHeaderRow() },
    { label: 'Delete table', command: chain => chain.deleteTable() },
];

const imageSource = (value: string) => {
    let url: URL;
    try {
        url = new URL(value.trim());
    } catch {
        throw new Error('Enter a valid HTTP or HTTPS image URL.');
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error('Enter a valid HTTP or HTTPS image URL.');
    }
    return url.href;
};

const tools: {
    label: string;
    icon: typeof Bold;
    active?: string;
    command: (chain: ChainedCommands) => ChainedCommands;
}[][] = [
    [
        { label: 'Undo', icon: Undo2, command: chain => chain.undo() },
        { label: 'Redo', icon: Redo2, command: chain => chain.redo() },
    ],
    [
        { label: 'Bold', icon: Bold, active: 'bold', command: chain => chain.toggleBold() },
        { label: 'Italic', icon: Italic, active: 'italic', command: chain => chain.toggleItalic() },
        { label: 'Underline', icon: Underline, active: 'underline', command: chain => chain.toggleUnderline() },
        { label: 'Strikethrough', icon: Strikethrough, active: 'strike', command: chain => chain.toggleStrike() },
        { label: 'Inline code', icon: Code, active: 'code', command: chain => chain.toggleCode() },
    ],
    [
        { label: 'Bullet list', icon: List, active: 'bulletList', command: chain => chain.toggleBulletList() },
        { label: 'Numbered list', icon: ListOrdered, active: 'orderedList', command: chain => chain.toggleOrderedList() },
        { label: 'Blockquote', icon: Quote, active: 'blockquote', command: chain => chain.toggleBlockquote() },
        { label: 'Code block', icon: CodeXml, active: 'codeBlock', command: chain => chain.toggleCodeBlock() },
    ],
    [
        { label: 'Horizontal rule', icon: Minus, command: chain => chain.setHorizontalRule() },
        { label: 'Line break', icon: CornerDownLeft, command: chain => chain.setHardBreak() },
        { label: 'Reset block formatting', icon: Pilcrow, command: chain => chain.clearNodes() },
        { label: 'Clear content', icon: Trash2, command: chain => chain.clearContent() },
    ],
];

interface RichTextEditorProps {
    label?: string;
    initialContent?: string;
    onChange?: (html: string) => void;
    disabled?: boolean;
    onUploadingChange?: (uploading: boolean) => void;
}

const RichTextEditor = ({ label = 'Content', initialContent = '', onChange, disabled = false, onUploadingChange }: RichTextEditorProps) => {
    const imagePanelId = useId();
    const [imageOpen, setImageOpen] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [imageAlt, setImageAlt] = useState('');
    const [imageError, setImageError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [imageFile, setImageFile] = useState<File>();
    const editor = useEditor({
        extensions: [StarterKit, Image, TableKit.configure({ table: { renderWrapper: true } })],
        editable: !disabled,
        editorProps: {
            attributes: {
                class: "rich-text-editor__content",
                role: "textbox",
                "aria-label": label,
                "aria-multiline": "true",
            }
        },
        content: initialContent,
        onUpdate: ({ editor }) => onChange?.(editor.getHTML()),
        immediatelyRender: false
    });
    useEffect(() => {
        editor?.setEditable(!disabled, false);
    }, [editor, disabled]);
    useEffect(() => {
        onUploadingChange?.(uploading);
    }, [onUploadingChange, uploading]);
    const toolbar = useEditorState({
        editor,
        selector: ({ editor }) => ({
            block: headings.find(level => editor?.isActive('heading', { level }))?.toString() ?? 'paragraph',
            inTable: editor?.isActive('table') ?? false,
            tableActions: tableActions.map(action => !!editor?.isActive('table') && action.command(editor.can().chain()).run()),
            groups: tools.map(group => group.map(tool => ({
                active: tool.active ? editor?.isActive(tool.active) ?? false : undefined,
                disabled: tool.label === 'Undo' ? !editor?.can().undo() : tool.label === 'Redo' ? !editor?.can().redo() : false,
            }))),
        }),
    });

    const insertImage = (src: string, alt: string) => {
        if (!editor || editor.isDestroyed) throw new Error('The editor is no longer available.');
        const source = imageSource(src);
        if (!editor.chain().focus().setImage({ src: source, alt }).run()) {
            throw new Error('Cannot insert an image here. Select a paragraph and try again.');
        }
        setImageOpen(false);
        setImageUrl('');
        setImageAlt('');
        setImageError('');
    };

    const insertFromUrl = () => {
        try {
            insertImage(imageUrl, imageAlt.trim());
        } catch (error) {
            setImageError(error instanceof Error ? error.message : 'Could not insert the image.');
        }
    };

    const uploadImage = async (file: File) => {
        setImageError('');
        setUploading(true);
        setImageFile(file);
        try {
            insertImage(await uploadImageFile(file), imageAlt.trim() || file.name);
        } catch (error) {
            setImageError(error instanceof Error ? error.message : 'Image upload failed. Please try again.');
            setImageOpen(true);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="rich-text-editor" role="group" aria-label={label} aria-disabled={disabled}>
            <div className="rich-text-editor__toolbar" role="group" aria-label="Text formatting">
                <Select
                    label="Text style" hideLabel
                    value={toolbar?.block ?? 'paragraph'}
                    disabled={!editor || disabled}
                    onChange={value => {
                        const level = headings.find(level => String(level) === value);
                        const chain = editor?.chain().focus();
                        if (level) chain?.setHeading({ level }).run();
                        else chain?.setParagraph().run();
                    }}
                    options={[{ value: 'paragraph', label: 'Paragraph' }, ...headings.map(level => ({ value: String(level), label: `Heading ${level}` }))]}
                />
                {tools.map((group, groupIndex) => (
                    <div className="rich-text-editor__group" key={groupIndex}>
                        {group.map(({ label, icon: Icon, command }, index) => (
                            <Tooltip key={label}>
                            <Button
                                type="button"
                                variant="ghost" size="sm" isIconOnly
                                aria-label={label}
                                aria-pressed={toolbar?.groups[groupIndex][index].active}
                                isDisabled={!editor || disabled || (toolbar?.groups[groupIndex][index].disabled ?? true)}
                                onMouseDown={event => event.preventDefault()}
                                onPress={() => editor && command(editor.chain().focus()).run()}
                            >
                                <Icon size={18} aria-hidden="true" />
                            </Button>
                            <Tooltip.Content>{label}</Tooltip.Content>
                            </Tooltip>
                        ))}
                    </div>
                ))}
                <div className="rich-text-editor__group">
                    <Tooltip>
                    <Button
                        type="button"
                        variant="ghost" size="sm" isIconOnly
                        aria-label="Insert table"
                        isDisabled={!editor || disabled || toolbar?.inTable}
                        onMouseDown={event => event.preventDefault()}
                        onPress={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
                    >
                        <Table2 size={18} aria-hidden="true" />
                    </Button>
                    <Tooltip.Content>Insert table</Tooltip.Content>
                    </Tooltip>
                    {toolbar?.inTable && (
                        <Select
                            label="Table actions" hideLabel placeholder="Table actions"
                            disabled={disabled}
                            value=""
                            onChange={value => {
                                const action = tableActions.find(action => action.label === value);
                                if (editor && action) action.command(editor.chain().focus()).run();
                            }}
                            options={tableActions.map((action, index) => ({ value: action.label, label: action.label, disabled: !toolbar.tableActions[index] }))}
                        />
                    )}
                    <Popover isOpen={imageOpen} onOpenChange={open => { setImageOpen(open); if (open) setImageError(''); }}>
                    <Tooltip>
                    <Button
                        type="button"
                        variant="ghost" size="sm" isIconOnly
                        aria-label="Insert image"
                        isDisabled={!editor || disabled}
                    >
                        <ImagePlus size={18} aria-hidden="true" />
                    </Button>
                    <Tooltip.Content>Insert image</Tooltip.Content>
                    </Tooltip>
                    <Popover.Content className="rich-text-editor__images" placement="bottom end">
                    <Popover.Dialog aria-label="Image options" aria-busy={uploading}>
                    <div className="rich-text-editor__image-dialog"
                    onKeyDown={event => {
                        if (event.key === 'Enter' && event.target instanceof HTMLInputElement && event.target.type !== 'file') {
                            event.preventDefault();
                            if (!uploading && !disabled) insertFromUrl();
                        }
                    }}
                >
                    <div className="rich-text-editor__image-field">
                        <Label htmlFor={`${imagePanelId}-alt`}>Image description (optional)</Label>
                        <Input id={`${imagePanelId}-alt`} type="text" value={imageAlt} disabled={uploading || disabled} onChange={event => setImageAlt(event.target.value)} />
                    </div>
                    <ImageUpload
                            label="Upload from computer"
                            file={imageFile}
                            uploading={uploading}
                            disabled={uploading || disabled}
                            onChange={event => {
                                const file = event.target.files?.[0];
                                event.target.value = '';
                                if (file) void uploadImage(file);
                            }}
                    />
                    <span className="rich-text-editor__image-hint">Or use an image URL</span>
                    <div className="rich-text-editor__image-field">
                        <Label htmlFor={`${imagePanelId}-url`}>Image URL</Label>
                        <Input id={`${imagePanelId}-url`}
                            type="url"
                            placeholder="https://example.com/image.jpg"
                            value={imageUrl}
                            disabled={uploading || disabled}
                            onChange={event => setImageUrl(event.target.value)}
                        />
                    </div>
                    <Button type="button" variant="secondary" isDisabled={uploading || disabled} onPress={insertFromUrl}>Insert image URL</Button>
                    {imageError && <p className="rich-text-editor__image-error" role="alert">{imageError}</p>}
                    </div>
                    </Popover.Dialog>
                    </Popover.Content>
                    </Popover>
                </div>
            </div>
            <EditorContent editor={editor} />
        </div>
    );
};

export default RichTextEditor;