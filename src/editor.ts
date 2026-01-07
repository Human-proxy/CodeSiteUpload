import { ClassicEditor, Essentials, Bold, Italic, Font, Paragraph, CodeBlock } from "ckeditor5";

export let editor: ClassicEditor;

const editorElement: HTMLElement | null = document.querySelector("#editor");

if (editorElement) {
    ClassicEditor
        .create(editorElement, {
            plugins: [Essentials, Bold, Italic, Font, Paragraph, CodeBlock],
            toolbar: [
                "undo", "redo", "codeBlock", "|", "bold", "italic", "|",
                "fontSize", "fontFamily", "fontColor", "fontBackgroundColor",
            ],
        })
        .then(newEditor => {
            editor = newEditor;
        })
        .catch((error: unknown) => {
            console.error(error);
        });
}
else {
    console.error("Editor element not found");
}
