Editable Portfolio — Usage

- Open `index.html` in a Chromium-based browser (Chrome, Edge, or Brave preferred).
- Click the "Edit Site" button in the top navigation to open the JSON editor.
- Edit the JSON data and click "Save & Apply" to apply changes in-page and persist them to your browser's `localStorage`.
- To update your repository files, use the "Export File" button to save an updated `data.js` file. If your browser supports the File System Access API, you'll be prompted to choose a save location; otherwise a download will start.

- To change the profile picture: open the editor, use "Upload Profile Image" to pick an image from your computer — the image will be embedded as a data URL and applied immediately. Use "Export File" to download an updated `data.js` containing the embedded image.

- To save the embedded profile image directly into your project folder: click "Save Image to Disk" in the editor. If your browser supports the File System Access API you'll be prompted to pick a location — choose `assets/profile.jpg` inside your project to overwrite the file. Otherwise the image will download and you can manually move it into `assets/`.

Notes

- Changes saved via "Save & Apply" are stored only in your browser (localStorage). Use "Export File" to produce a file you can copy back into your project.
- The export file is a JavaScript file (`data.js`) that contains the updated `resumeData` variable.
- For permanent changes in your repo, replace the workspace `data.js` with the exported file and commit.
