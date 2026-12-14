import { getResponse, getToken } from "./apiBase.js";

export async function uploadImportFile(file, message) {
    message.textContent = "";

    if (!file || file.size === 0) {
        message.textContent = "Vælg en fil med indhold.";
        return null;
    }

    if (file.size > 5 * 1024 * 1024) {
        message.textContent = "Filen må højst være 5 MB.";
        return null;
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await getResponse("Import/csv", "POST", getToken(), formData, message);
    if (response === null) {
        return null;
    }

    if (!response.ok) {
        message.textContent = response.status === 400
            ? (await response.text()) || "Filen kunne ikke importeres."
            : `Filen kunne ikke importeres (HTTP ${response.status}).`;
        return null;
    }

    return await response.json();
}
