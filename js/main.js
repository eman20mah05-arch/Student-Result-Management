// ===== الكلاس Student مع الحقول الخاصة (Encapsulation) =====
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // دالة مساعدة (حارس الأمان): تتحقق من أن القيمة رقم بين 0 و 100
  static #validatePercent(value, label) {
    if (value === "" || value === null || value === undefined || Number.isNaN(Number(value))) {
      throw new Error(`حقل "${label}" مطلوب ويجب أن يكون رقماً.`);
    }
    const num = Number(value);
    if (num < 0 || num > 100) {
      throw new Error(`"${label}" يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب مطلوب ولا يمكن تركه فارغاً.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.#validatePercent(value, "درجة المادة 1"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.#validatePercent(value, "درجة المادة 2"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.#validatePercent(value, "درجة المادة 3"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.#validatePercent(value, "نسبة الحضور"); }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== سلة حفظ الطلاب =====
const studentsList = [];

// ===== الإمساك بعناصر الشاشة =====
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// ===== مساعدات العرض =====
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

// منع حقن HTML من اسم الطالب
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderStudents() {
  studentsBox.innerHTML = studentsList
    .map(
      (s) => `
        <div class="student-item">
          <span class="fw-semibold">${escapeHTML(s.name)}</span>
          <span class="text-secondary small">المتوسط: ${s.average.toFixed(1)} | الحضور: ${s.attendance}%</span>
        </div>`
    )
    .join("");
}

// ===== زر إضافة طالب =====
addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();
    clearError();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    showError(error.message);
  }
};

// ===== زر لجنة الرأفة =====
mercyBtn.onclick = function () {
  // Filter: المتوسط بين 40 و 49
  const struggling = studentsList.filter((s) => s.average >= 40 && s.average <= 49);

  // Map: إضافة 5 درجات رأفة
  const adjusted = struggling.map((s) => ({
    name: s.name,
    newAverage: s.average + 5,
  }));

  // Reduce: مجموع المتوسطات الجديدة ثم القسمة على العدد (مع منع القسمة على صفر)
  const total = adjusted.reduce((sum, s) => sum + s.newAverage, 0);
  const overallAverage = adjusted.length > 0 ? total / adjusted.length : 0;

  if (adjusted.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسط بين 40 و 49) حالياً.</div>`;
    return;
  }

  reportBox.innerHTML = `
    <div class="report-stat mb-3">
      <div class="text-secondary small">عدد الطلاب المتعثرين</div>
      <div class="value">${adjusted.length}</div>
    </div>
    <h3 class="h6">أسماء الطلاب بعد الرأفة</h3>
    <ul class="list-group mb-3">
      ${adjusted
        .map(
          (s) => `
        <li class="list-group-item d-flex justify-content-between">
          <span>${escapeHTML(s.name)}</span>
          <span class="text-secondary">${s.newAverage.toFixed(1)}</span>
        </li>`
        )
        .join("")}
    </ul>
    <div class="report-stat">
      <div class="text-secondary small">المتوسط العام بعد الرأفة</div>
      <div class="value">${overallAverage.toFixed(2)}</div>
    </div>`;
};