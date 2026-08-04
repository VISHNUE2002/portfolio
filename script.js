const heroName = document.getElementById('hero-name');
const heroHeadline = document.getElementById('hero-headline');
const summary = document.getElementById('summary');
const skillsList = document.getElementById('skills-list');
const experienceList = document.getElementById('experience-list');
const projectsList = document.getElementById('projects-list');
const educationList = document.getElementById('education-list');
const certificationsList = document.getElementById('certifications-list');

const contactEmail = document.getElementById('contact-email');
const contactPhone = document.getElementById('contact-phone');
const contactLinkedin = document.getElementById('contact-linkedin');

const profileImg = document.querySelector('.hero-card img');

function renderResume() {
  heroName.textContent = resumeData.name;
  heroHeadline.textContent = resumeData.headline;
  summary.innerHTML = `<p>${resumeData.summary}</p>`;

  contactEmail.innerHTML = `<strong>Email:</strong> <a href="mailto:${resumeData.contact.email}">${resumeData.contact.email}</a>`;
  contactPhone.innerHTML = `<strong>Phone:</strong> ${resumeData.contact.phone}`;
  contactLinkedin.innerHTML = `<strong>LinkedIn:</strong> <a href="https://${resumeData.contact.linkedin}" target="_blank" rel="noreferrer">${resumeData.contact.linkedin}</a>`;

  skillsList.innerHTML = resumeData.skills
    .map((skill) => `<div class="skill-item">${skill}</div>`)
    .join('');

  experienceList.innerHTML = resumeData.experience
    .map(
      (item) => `
      <article class="card">
        <h3>${item.title}</h3>
        <p class="meta"><strong>${item.company}</strong> • ${item.period}</p>
        <p class="details">${item.details}</p>
        <div class="tech-list">
          ${item.tech.map((tech) => `<span class="tech-pill">${tech}</span>`).join('')}
        </div>
      </article>
    `
    )
    .join('');

  projectsList.innerHTML = resumeData.projects
    .map(
      (item) => `
      <article class="card">
        <h3>${item.title}</h3>
        <p class="meta">${item.period}</p>
        <p class="details">${item.details}</p>
        <div class="tech-list">
          ${item.tech.map((tech) => `<span class="tech-pill">${tech}</span>`).join('')}
        </div>
      </article>
    `
    )
    .join('');

  educationList.innerHTML = resumeData.education
    .map(
      (item) => `
      <article class="card">
        <h3>${item.degree}</h3>
        <p class="meta"><strong>${item.institution}</strong> • ${item.period}</p>
        <p class="details">${item.result}</p>
      </article>
    `
    )
    .join('');

  certificationsList.innerHTML = resumeData.certifications
    .map((item) => `<span class="chip">${item}</span>`)
    .join('');

  // profile image (use uploaded dataURL if present)
  try {
    if (profileImg) profileImg.src = resumeData.profileImage || 'assets/profile.jpg';
  } catch (e) {
    console.warn('Failed to set profile image', e);
  }
}

// Load saved edits from localStorage (if present)
function loadSavedData() {
  try {
    const raw = localStorage.getItem('resumeData_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        resumeData = parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load saved resume data', e);
  }
}

// Persist current resumeData to localStorage
function persistLocal() {
  try {
    localStorage.setItem('resumeData_v1', JSON.stringify(resumeData));
  } catch (e) {
    console.warn('Failed to persist resume data', e);
  }
}

// Editor UI
function initEditorControls() {
  const editBtn = document.getElementById('edit-btn');
  const modal = document.getElementById('editor-modal');
  const textarea = document.getElementById('editor-json');
  const saveBtn = document.getElementById('editor-save');
  const exportBtn = document.getElementById('editor-export');
  const saveImageBtn = document.getElementById('editor-save-image');
  const cancelBtn = document.getElementById('editor-cancel');
  const closeBtn = document.getElementById('editor-close');
  const uploadInput = document.getElementById('editor-upload-input');

  function openEditor() {
    textarea.value = JSON.stringify(resumeData, null, 2);
    modal.setAttribute('aria-hidden', 'false');
    textarea.focus();
  }

  function closeEditor() {
    modal.setAttribute('aria-hidden', 'true');
  }

  editBtn?.addEventListener('click', openEditor);
  closeBtn?.addEventListener('click', closeEditor);
  cancelBtn?.addEventListener('click', closeEditor);

  saveBtn?.addEventListener('click', () => {
    try {
      const updated = JSON.parse(textarea.value);
      resumeData = updated;
      persistLocal();
      renderResume();
      closeEditor();
      alert('Changes applied and saved locally. Use Export to download a file.');
    } catch (e) {
      alert('Invalid JSON: ' + e.message);
    }
  });

  exportBtn?.addEventListener('click', async () => {
    try {
      await exportDataFile(JSON.stringify(resumeData, null, 2), 'data.js');
    } catch (e) {
      alert('Export failed: ' + e.message);
    }
  });

  // handle profile image upload
  uploadInput?.addEventListener('change', (ev) => {
    const file = uploadInput.files && uploadInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const dataUrl = e.target.result;
      resumeData.profileImage = dataUrl;
      textarea.value = JSON.stringify(resumeData, null, 2);
      persistLocal();
      renderResume();
      alert('Profile image updated in page and saved locally. Export to download a file.');
    };
    reader.readAsDataURL(file);
  });

  saveImageBtn?.addEventListener('click', async () => {
    try {
      if (!resumeData.profileImage) return alert('No profile image found. Upload one first.');
      await exportImageFile(resumeData.profileImage, 'profile.jpg');
    } catch (e) {
      alert('Save image failed: ' + e.message);
    }
  });
}

async function exportDataFile(text, filename = 'data.js') {
  const fileContents = `let resumeData = ${text};\n`;
  // Try File System Access API
  if (window.showSaveFilePicker) {
    const opts = {
      suggestedName: filename,
      types: [
        {
          description: 'JavaScript file',
          accept: { 'application/javascript': ['.js'] }
        }
      ]
    };
    const handle = await window.showSaveFilePicker(opts);
    const writable = await handle.createWritable();
    await writable.write(fileContents);
    await writable.close();
    alert('File saved.');
    return;
  }

  // Fallback: download
  const blob = new Blob([fileContents], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function exportImageFile(dataUrl, filename = 'profile.jpg') {
  // convert dataURL to blob
  const res = await fetch(dataUrl);
  const blob = await res.blob();

  // Try File System Access API
  if (window.showSaveFilePicker) {
    const opts = {
      suggestedName: filename,
      types: [
        {
          description: 'Image file',
          accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }
        }
      ]
    };
    const handle = await window.showSaveFilePicker(opts);
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    alert('Image saved.');
    return;
  }

  // fallback: download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Initialize
loadSavedData();
renderResume();
initEditorControls();
