const API = window.API_BASE_URL || "http://localhost:5000/api";
const rows = document.getElementById("studentRows");
const modal = document.getElementById("modal");
const form = document.getElementById("studentForm");
const notice = document.getElementById("notice");
let students = [];
let editingId = null;

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data?.error || "Request failed");
  return data;
}
function initials(name) { return name.split(" ").map(p => p[0]).slice(0,2).join("").toUpperCase(); }
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function render(list) {
  rows.innerHTML = list.map(s => `<tr>
    <td><div class="student-cell"><span class="avatar">${escapeHtml(initials(s.name))}</span><span>${escapeHtml(s.name)}<span class="muted">${escapeHtml(s.email)}</span></span></div></td>
    <td>${escapeHtml(s.rollNo)}</td><td><span class="pill">${escapeHtml(s.course)}</span></td>
    <td>${escapeHtml(s.year)}</td>
    <td><div class="actions"><button class="action" data-edit="${escapeHtml(s.id)}">Edit</button><button class="action delete" data-delete="${escapeHtml(s.id)}">Delete</button></div></td>
  </tr>`).join("");
  document.getElementById("emptyState").hidden = list.length !== 0;
  document.getElementById("recordCount").textContent = `${list.length} record${list.length === 1 ? "" : "s"} shown`;
  document.getElementById("totalCount").textContent = students.length;
  document.getElementById("courseCount").textContent = new Set(students.map(s => s.course)).size;
  document.getElementById("yearCount").textContent = new Set(students.map(s => s.year)).size;
}
async function loadStudents(search = "") {
  try {
    students = await request(`/students${search ? `?search=${encodeURIComponent(search)}` : ""}`);
    render(students);
    notice.textContent = "";
  } catch (error) {
    notice.textContent = `Could not connect to the API: ${error.message}. Start the backend and check frontend/config.js.`;
    rows.innerHTML = "";
    document.getElementById("recordCount").textContent = "API connection unavailable";
  }
}
function openModal(student = null) {
  editingId = student?.id || null;
  form.reset();
  document.getElementById("modalTitle").textContent = student ? "Edit Student" : "Add New Student";
  document.getElementById("saveBtn").textContent = student ? "Update Student" : "Save Student";
  if (student) Object.entries(student).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; });
  document.getElementById("formError").textContent = "";
  modal.hidden = false;
}
function closeModal() { modal.hidden = true; editingId = null; }
document.getElementById("addBtn").addEventListener("click", () => openModal());
document.getElementById("closeBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
document.getElementById("searchInput").addEventListener("input", e => loadStudents(e.target.value));
rows.addEventListener("click", async e => {
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  if (editId) {
    const student = students.find(s => s.id === editId);
    if (student) openModal(student);
  }
  if (deleteId && confirm("Are you sure you want to delete this student?")) {
    try { await request(`/students/${deleteId}`, { method: "DELETE" }); notice.textContent = "Student deleted successfully."; await loadStudents(document.getElementById("searchInput").value); }
    catch (error) { notice.textContent = error.message; }
  }
});
form.addEventListener("submit", async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(form).entries());
  try {
    await request(editingId ? `/students/${editingId}` : "/students", {
      method: editingId ? "PUT" : "POST", body: JSON.stringify(body)
    });
    closeModal();
    document.getElementById("searchInput").value = "";
    await loadStudents();
    notice.textContent = editingId ? "Student updated successfully." : "Student added successfully.";
  } catch (error) { document.getElementById("formError").textContent = error.message; }
});
loadStudents();
