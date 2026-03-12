"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import YouTube from "@tiptap/extension-youtube";
import { Bold, Heading1, Heading2, ImagePlus, Italic, List, PlusSquare, Youtube } from "lucide-react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { firebaseStorage } from "@/lib/firebase/config";
import { VerdictBox } from "./extensions/verdict-box";

type Category = "games" | "movies" | "anime";

export function ArticleEditor() {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState<Category>("games");
  const [themeColor, setThemeColor] = useState("#4f46e5");
  const [coverImage, setCoverImage] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      VerdictBox,
      YouTube.configure({
        controls: true,
        nocookie: true,
        modestBranding: true,
      }),
    ],
    content: "<p>Napiš článek…</p>",
    editorProps: {
      attributes: {
        class:
          "prose prose-invert min-h-[380px] max-w-none rounded-xl border border-slate-700 bg-slate-900/70 p-4 focus:outline-none",
      },
    },
  });

  const toolbarBtn = useMemo(
    () =>
      "inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 transition hover:border-cyan-500 hover:text-cyan-300",
    [],
  );

  const uploadImageToStorage = async (file: File) => {
    const fileRef = ref(firebaseStorage, `articles/content/${Date.now()}-${file.name}`);
    await uploadBytes(fileRef, file);
    return getDownloadURL(fileRef);
  };

  const onInsertImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    try {
      setIsUploading(true);
      const url = await uploadImageToStorage(file);
      editor.chain().focus().setImage({ src: url, alt: file.name }).run();
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const onCoverUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const fileRef = ref(firebaseStorage, `articles/covers/${Date.now()}-${file.name}`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      setCoverImage(url);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const insertYouTube = () => {
    if (!editor || !youtubeUrl.trim()) return;
    editor.commands.setYoutubeVideo({ src: youtubeUrl.trim(), width: 840, height: 472 });
    setYoutubeUrl("");
  };

  if (!editor) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <div className="flex flex-wrap gap-2">
          <button className={toolbarBtn} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} type="button">
            <Heading1 size={16} /> H1
          </button>
          <button className={toolbarBtn} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} type="button">
            <Heading2 size={16} /> H2
          </button>
          <button className={toolbarBtn} onClick={() => editor.chain().focus().toggleBold().run()} type="button">
            <Bold size={16} /> Bold
          </button>
          <button className={toolbarBtn} onClick={() => editor.chain().focus().toggleItalic().run()} type="button">
            <Italic size={16} /> Italic
          </button>
          <button className={toolbarBtn} onClick={() => editor.chain().focus().toggleBulletList().run()} type="button">
            <List size={16} /> Bullet List
          </button>
          <button className={toolbarBtn} onClick={() => imageInputRef.current?.click()} type="button">
            <ImagePlus size={16} /> Image
          </button>
          <button
            className={toolbarBtn}
            onClick={() =>
              editor
                .chain()
                .focus()
                .setVerdictBox({ score: 90, pros: "Skvělý art direction", cons: "Místy slabší pacing" })
                .run()
            }
            type="button"
          >
            <PlusSquare size={16} /> Verdict Box
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-3">
          <Youtube size={18} className="text-rose-300" />
          <input
            className="min-w-[260px] flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            placeholder="Vlož YouTube URL"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
          />
          <button className={toolbarBtn} onClick={insertYouTube} type="button">
            Vložit video
          </button>
        </div>

        <input ref={imageInputRef} className="hidden" type="file" accept="image/*" onChange={onInsertImage} />
        <EditorContent editor={editor} />
        {isUploading && <p className="text-sm text-cyan-300">Nahrávám soubor do Firebase Storage…</p>}
      </section>

      <aside className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <h2 className="text-lg font-semibold text-slate-100">Metadata článku</h2>

        <label className="block space-y-1">
          <span className="text-sm text-slate-300">Kategorie</span>
          <select
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
          >
            <option value="games">Games</option>
            <option value="movies">Movies</option>
            <option value="anime">Anime</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-slate-300">Náhledový obrázek</span>
          <button
            type="button"
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-left text-sm hover:border-cyan-500"
            onClick={() => coverInputRef.current?.click()}
          >
            Nahrát cover image
          </button>
          <input ref={coverInputRef} className="hidden" type="file" accept="image/*" onChange={onCoverUpload} />
          {coverImage && (
            <img src={coverImage} alt="Náhled článku" className="mt-2 h-32 w-full rounded-lg object-cover" />
          )}
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-slate-300">Barva tématu (Chameleon)</span>
          <input
            type="color"
            value={themeColor}
            onChange={(e) => setThemeColor(e.target.value)}
            className="h-10 w-full cursor-pointer rounded-md border border-slate-700 bg-slate-900"
          />
        </label>

        <div className="rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-slate-300">
          <p>
            <span className="text-slate-100">Kategorie:</span> {category}
          </p>
          <p>
            <span className="text-slate-100">Chameleon Color:</span> {themeColor}
          </p>
        </div>
      </aside>
    </div>
  );
}
