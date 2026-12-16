"use client";

import { BlogsTypeSchema, BlogWriteSchema, BlogWriteType } from "@/@types/Blogs.types";
import { Button, Checkbox, Fieldset, Form, Input, Label, ProgressBar, Select, TextArea } from "@/components/admin/ui/AdminUI";
import RichTextEditor from "@/block/ui/rich-text-editor/RichTextEditor";
import { useBlogListing, useCreateBlog, useUpdateBlog } from "@/hooks/useBlogListing";
import { useSkills } from "@/hooks/useSkills";
import { uploadImageFile } from "@/libs/upload-image";
import ImageUpload from "@/block/ui/image-upload/ImageUpload";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ArrowLeft, ArrowRight, Check, Circle, Feather, Lightbulb, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { countWords, htmlToPlainText } from "@/libs/utils";
import "./blog-studio.css";

interface AddEditBlogsProps { blogId?: string; onClose: () => void }

const writingSparks = [
    "What did you learn the hard way that could save someone else an afternoon?",
    "Take one small engineering decision. Explain the trade-off behind it.",
    "Start with a bug, a surprising result, or a question you could not leave alone.",
    "Show how you built something. Share the messy middle, not just the finish.",
];

const BlogForm = ({ blogId, onClose, initialValues }: AddEditBlogsProps & { initialValues: BlogWriteType }) => {
    const { createBlog, isCreating } = useCreateBlog();
    const { updateBlog, isUpdating } = useUpdateBlog();
    const { skills, isSkillsLoading, isSkillsError, skillsError } = useSkills();
    const [isUploading, setUploading] = useState(false);
    const [isCoverUploading, setCoverUploading] = useState(false);
    const [coverFile, setCoverFile] = useState<File>();
    const [coverError, setCoverError] = useState('');
    const [spark, setSpark] = useState(0);
    const hasPendingUpload = isUploading || isCoverUploading;
    const isSaving = isCreating || isUpdating;
    const { register, control, handleSubmit, getValues, setValue, setError, formState: { errors, isDirty } } = useForm<BlogWriteType>({
        defaultValues: initialValues,
        resolver: values => {
            const result = BlogWriteSchema.safeParse(values);
            return result.success ? { values: result.data, errors: {} } : {
                values: {},
                errors: Object.fromEntries(result.error.issues.map(issue => [
                    issue.path[0], { type: 'validate', message: issue.message },
                ])),
            };
        },
    });
    const coverImage = useWatch({ control, name: 'coverImage' });
    const title = useWatch({ control, name: 'title' });
    const content = useWatch({ control, name: 'content' });
    const category = useWatch({ control, name: 'category' });
    const status = useWatch({ control, name: 'status' });
    const words = countWords(htmlToPlainText(content));
    const milestones = [
        { label: 'Give it a title', complete: BlogWriteSchema.shape.title.safeParse(title).success },
        { label: 'Tell your story', complete: BlogWriteSchema.shape.content.safeParse(content).success },
        { label: 'Pick a category', complete: BlogWriteSchema.shape.category.safeParse(category).success },
    ];
    const completed = milestones.filter(item => item.complete).length;
    const blocked = isSaving || hasPendingUpload;
    const close = () => {
        if (!isDirty || window.confirm('Leave without saving your article changes?')) onClose();
    };

    useEffect(() => {
        if (!isDirty && !blocked) return;
        const beforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        const beforeNavigate = (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const link = event.target instanceof Element ? event.target.closest('a') : null;
            if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
            const destination = new URL(link.href);
            if (destination.origin === location.origin && destination.pathname === location.pathname && destination.search === location.search) return;
            if (blocked) {
                event.preventDefault();
                event.stopPropagation();
                setError('root', { message: 'Please wait for the current save or image upload to finish.' });
            } else if (!window.confirm('Leave without saving your article changes?')) {
                event.preventDefault();
                event.stopPropagation();
            }
        };
        window.addEventListener('beforeunload', beforeUnload);
        document.addEventListener('click', beforeNavigate, true);
        return () => {
            window.removeEventListener('beforeunload', beforeUnload);
            document.removeEventListener('click', beforeNavigate, true);
        };
    }, [isDirty, blocked, setError]);
    const uploadCover = async (file: File) => {
        setCoverError('');
        setCoverUploading(true);
        setCoverFile(file);
        try {
            const url = await uploadImageFile(file);
            setValue('coverImage', url, { shouldDirty: true, shouldValidate: true });
        } catch (error) {
            setCoverError(error instanceof Error ? error.message : 'Cover image upload failed. Please try again.');
        } finally {
            setCoverUploading(false);
            setCoverFile(undefined);
        }
    };
    const submit = (values: BlogWriteType) => {
        if (isSaving || hasPendingUpload) {
            setError('root', { message: 'Please wait for the current save or image upload to finish.' });
            return;
        }
        if (coverError) {
            setError('root', { message: 'Retry or discard the failed cover upload before saving.' });
            return;
        }
        const callbacks = {
            onSuccess: onClose,
            onError: (error: Error) => setError('root', { message: error.message }),
        };
        if (blogId) {
            updateBlog({ ...values, _id: blogId }, callbacks);
        } else {
            createBlog(values, callbacks);
        }
    };

    return (
        <Form className="blog-studio" onSubmit={handleSubmit(submit)} validationBehavior="aria">
            <header className="blog-studio__header">
                <div>
                    <Link href="/admin/blogs" className="blog-studio__back"><ArrowLeft size={15} aria-hidden />All articles</Link>
                    <p className="admin-eyebrow"><Feather size={14} aria-hidden />Your writing studio</p>
                    <h1>{blogId ? 'Make a good story even better.' : 'Small idea. Great story.'}</h1>
                    <p>A little curiosity, a blank page, and your point of view.</p>
                </div>
                <div className="blog-studio__save">
                    <span aria-live="polite"><span className={`admin-status-dot ${status === 'published' ? '' : 'admin-status-dot--draft'}`} />{isSaving ? 'Saving your story...' : isDirty ? 'Unsaved changes' : 'Ready when you are'}</span>
                    <Button type="submit" variant="primary" disabled={blocked || !!coverError}>
                        <Send size={16} aria-hidden />{isSaving ? 'Saving...' : blogId ? 'Update Blog' : status === 'published' ? 'Publish Blog' : 'Save Draft'}
                    </Button>
                </div>
            </header>
            {errors.root?.message && <p role="alert" className="mb-2 text-red-500">{errors.root.message}</p>}
            <Fieldset disabled={isSaving} className="blog-studio__layout">
                <section className="blog-studio__paper" aria-label="Writing canvas">
                <div className="blog-studio__paper-heading"><span><Feather size={16} aria-hidden />The canvas is yours</span><span>{new Intl.NumberFormat().format(words)} {words === 1 ? 'word' : 'words'} / {words ? Math.ceil(words / 200) : 0} min read</span></div>
                <div className="blog-studio__title">
                <Label htmlFor="blog-title" className="sr-only">Title</Label>
                <TextArea id="blog-title" rows={2} placeholder="Give your story a headline..." aria-invalid={!!errors.title} aria-describedby={errors.title ? "blog-title-error" : undefined} {...register('title', {
                    onBlur: event => {
                        if (!getValues('slug').trim()) {
                            setValue('slug', event.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
                        }
                    },
                })} />
                {errors.title?.message && <p id="blog-title-error" role="alert" className="admin-field__error">{errors.title.message}</p>}
                </div>
                <input type="hidden" {...register('coverImage')} />
                <ImageUpload
                    label="Cover image"
                    aria-label="Cover image"
                    previewUrl={coverImage}
                    file={coverFile}
                    previewAlt="Blog cover preview"
                    wide={!!coverImage || !!coverFile}
                    uploading={isCoverUploading}
                    uploadingText="Uploading cover image..."
                    disabled={isCoverUploading}
                    error={errors.coverImage?.message}
                    onRemove={() => {
                        setValue('coverImage', '', { shouldDirty: true, shouldValidate: true });
                        setCoverError('');
                    }}
                    onChange={event => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (file) void uploadCover(file);
                    }}
                />
                {coverError && (
                    <div className="mb-4">
                        <p role="alert" className="mb-2 text-red-500">{coverError}</p>
                        <Button variant="secondary" onClick={() => setCoverError('')}>Discard failed upload</Button>
                    </div>
                )}
                <div className="blog-studio__content-heading"><h2>Tell your story</h2><span>Make it useful. Make it yours.</span></div>
                <Controller name="content" control={control} render={({ field }) => (
                    <RichTextEditor
                        label="Blog content"
                        initialContent={initialValues.content}
                        onChange={field.onChange}
                        disabled={isSaving}
                        onUploadingChange={setUploading}
                    />
                )} />
                {errors.content?.message && <p role="alert" className="admin-field__error">{errors.content.message}</p>}
                <footer className="blog-studio__paper-footer"><span>Your voice, your pace. Save when you are ready.</span><Button variant="secondary" onClick={close} disabled={blocked}>Cancel</Button></footer>
                </section>
                <aside className="blog-studio__aside" aria-label="Article settings">
                <section className="blog-studio__panel">
                    <div className="blog-studio__panel-heading"><Send size={16} aria-hidden /><h2>The finishing touches</h2></div>
                    <p>Keep it a draft, or send it out into the world.</p>
                <Controller name="status" control={control} render={({ field }) => (
                    <Select label="Status" name={field.name} value={field.value ?? 'draft'} onChange={field.onChange}
                        onBlur={field.onBlur} triggerRef={field.ref} disabled={isSaving}
                        className="blog-studio__status" options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
                )} />
                <Input label="Category" aria-label="Category" placeholder="e.g. Frontend engineering" error={errors.category?.message} {...register('category')} />
                <Input label="Author" aria-label="Author" error={errors.author?.message} {...register('author')} />
                <Input label="Slug" aria-label="Slug" placeholder="your-story-url" error={errors.slug?.message} {...register('slug')} />
                <p className="blog-studio__hint">Your URL slug is suggested from the title. You can make it your own.</p>
                </section>
                <section className="blog-studio__panel">
                <Fieldset>
                    <Fieldset.Legend className="blog-studio__legend">Skills (optional)</Fieldset.Legend>
                    <p className="blog-studio__hint">Connect your story to the tools behind it.</p>
                    {isSkillsLoading && <p role="status">Loading skills...</p>}
                    {isSkillsError && <p role="alert">{skillsError?.message || 'Failed to load skills'}</p>}
                    {!isSkillsLoading && !isSkillsError && skills.length === 0 && <p className="blog-studio__hint">No skills yet. You can add them in the Skills section.</p>}
                    <div className="blog-studio__skills">
                        <Controller name="skills" control={control} render={({ field }) => <>
                            {skills.map(skill => skill._id && (
                                <Checkbox key={skill._id} name={field.name} value={skill._id} onBlur={field.onBlur}
                                    isSelected={field.value.includes(skill._id)} isDisabled={isSaving}
                                    onChange={selected => field.onChange(selected ? [...field.value, skill._id] : field.value.filter(id => id !== skill._id))}>
                                    <Checkbox.Content>
                                        <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>{skill.name}
                                    </Checkbox.Content>
                                </Checkbox>
                            ))}
                        </>} />
                    </div>
                    {errors.skills?.message && <p role="alert">{errors.skills.message}</p>}
                </Fieldset>
                </section>
                <section className="blog-studio__panel blog-studio__checklist" aria-label="Story checklist">
                    <div className="blog-studio__panel-heading"><Sparkles size={16} aria-hidden /><h2>A story taking shape</h2><span>{completed}/3</span></div>
                    <ProgressBar value={completed} maxValue={3} aria-label="Story readiness" size="sm">
                        <ProgressBar.Track><ProgressBar.Fill /></ProgressBar.Track>
                    </ProgressBar>
                    <ul>{milestones.map(item => <li key={item.label} data-complete={item.complete}>{item.complete ? <Check size={16} aria-hidden /> : <Circle size={16} aria-hidden />}{item.label}<span className="sr-only">{item.complete ? ': complete' : ': incomplete'}</span></li>)}</ul>
                    <p className="blog-studio__hint">{completed === 3 ? 'Looking good. Review your settings, then save.' : 'One small step at a time. You have got this.'}</p>
                </section>
                <section className="blog-studio__spark" aria-label="Writing inspiration">
                    <span><Lightbulb size={17} aria-hidden />A little writing spark</span>
                    <p aria-live="polite">{writingSparks[spark]}</p>
                    <Button type="button" variant="ghost" onPress={() => setSpark(value => (value + 1) % writingSparks.length)}>Try another spark<ArrowRight size={14} aria-hidden /></Button>
                </section>
                </aside>
            </Fieldset>
        </Form>
    );
};

const AddEditBlogs = ({ blogId, onClose }: AddEditBlogsProps) => {
    const { blogs, isLoading, isError, error } = useBlogListing(undefined, true);
    const current = blogId ? blogs?.find(blog => blog._id === blogId) : undefined;
    if (blogId) {
        if (isLoading) return <p role="status">Loading blog...</p>;
        if (isError) return <p role="alert">{error?.message || 'Failed to load blog'}</p>;
        if (!current) return <p role="alert">Blog not found.</p>;
    }
    return <BlogForm
        key={blogId ?? 'new'}
        blogId={blogId}
        onClose={onClose}
        initialValues={{
            title: current?.title ?? '',
            slug: current?.slug ?? '',
            category: current?.category ?? '',
            content: current?.content ?? '',
            status: current?.status ?? 'draft',
            author: current?.author ?? BlogsTypeSchema.shape.author.parse(undefined),
            coverImage: current?.coverImage ?? '',
            skills: current?.skills?.map(skill => skill._id) ?? [],
        }}
    />;
};

export default AddEditBlogs;
