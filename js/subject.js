import { setupAuthButton } from "./auth.js";

const subjectTitle = document.getElementById("subject-title");
const subjectMessage = document.getElementById("subject-message");

setupAuthButton();

async function loadSubject() {
    const subjectId = new URLSearchParams(window.location.search).get("subject");
    const response = await fetch("./assets/subjects.json");

    if (!response.ok) {
        throw new Error(`Failed to load subjects.json (${response.status})`);
    }

    const data = await response.json();
    const subject = data.groups
        .flatMap(group => group.subjects)
        .find(item => item.id === subjectId);

    if (!subject) {
        subjectTitle.textContent = "Subject not found";
        subjectMessage.textContent = "Return home and choose a subject folder.";
        return;
    }

    subjectTitle.textContent = subject.name;
    document.title = `${subject.name} | Chill Station`;
}

loadSubject().catch(error => {
    console.error("Subject Page Error:", error);
    subjectTitle.textContent = "Unable to load subject";
    subjectMessage.textContent = "Please return home and try again.";
});
