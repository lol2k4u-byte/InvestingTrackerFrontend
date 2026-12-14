import { uploadImportFile } from "./services/importApi.js";

const form = document.getElementById("importForm");
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("importFile");
const selectedFileLabel = document.getElementById("selectedFile");
const importButton = document.getElementById("importButton");
const message = document.getElementById("message");
const status = document.getElementById("importStatus");
const resultDetails = document.getElementById("resultDetails");
const result = document.getElementById("importResult");

let selectedFile = null;
let importing = false;

fileInput.addEventListener("change", () => selectFile(fileInput.files));

document.addEventListener("dragover", event => {
    if (event.dataTransfer.types.includes("Files")) {
        event.preventDefault();
        event.dataTransfer.dropEffect = importing ? "none" : "copy";
        dropZone.classList.toggle("dragOver", !importing);
    }
});

document.addEventListener("dragleave", event => {
    if (event.relatedTarget === null) {
        dropZone.classList.remove("dragOver");
    }
});

document.addEventListener("drop", event => {
    dropZone.classList.remove("dragOver");
    if (!event.dataTransfer.types.includes("Files")) {
        return;
    }

    event.preventDefault();
    if (!importing) {
        const files = event.dataTransfer.files;
        selectFile(files);
        if (selectedFile) {
            fileInput.files = files;
        }
    }
});

form.addEventListener("submit", async event => {
    event.preventDefault();
    if (importing || !selectedFile) {
        return;
    }

    importing = true;
    fileInput.disabled = true;
    importButton.disabled = true;
    clearResult();
    status.textContent = "Importerer filen …";

    try {
        const response = await uploadImportFile(selectedFile, message);
        status.textContent = "";
        if (response !== null) {
            result.textContent = JSON.stringify(response, null, 2);
            resultDetails.hidden = false;
            resultDetails.open = true;
            status.textContent = "Importsvaret er modtaget.";
            fileInput.value = "";
            selectedFile = null;
            selectedFileLabel.textContent = "";
        }
    } catch (error) {
        console.error(error);
        status.textContent = "";
        message.textContent = "Importsvaret kunne ikke læses.";
    } finally {
        importing = false;
        fileInput.disabled = false;
        importButton.disabled = !selectedFile;
    }
});

function selectFile(files) {
    clearResult();
    message.textContent = "";
    selectedFile = null;

    if (files.length > 1) {
        message.textContent = "Vælg én fil ad gangen.";
    } else if (files.length === 1) {
        const file = files[0];
        if (/\.(csv|xlsx)$/i.test(file.name)) {
            selectedFile = file;
        } else {
            message.textContent = "Vælg en fil med filtypen .csv eller .xlsx.";
        }
    }

    if (!selectedFile) {
        fileInput.value = "";
    }
    selectedFileLabel.textContent = selectedFile ? `Valgt fil: ${selectedFile.name}` : "";
    importButton.disabled = !selectedFile;
}

function clearResult() {
    status.textContent = "";
    result.textContent = "";
    resultDetails.hidden = true;
}
