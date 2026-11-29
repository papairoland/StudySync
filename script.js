function $(selector) {
  return document.querySelector(selector);
}

function dateString(date) {
  return date.toISOString().slice(0, 10);
}

function today() {
  return dateString(new Date());
}

function inDays(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return dateString(date);
}

function newId() {
  return Math.random().toString(36).slice(2, 9);
}

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function gradeOf(points) {
  if (points >= 85) return 5;
  if (points >= 70) return 4;
  if (points >= 55) return 3;
  if (points >= 40) return 2;
  return 1;
}

function fmt(number) {
  if (number == null) return '–';
  return (Math.round(number * 10) / 10).toString().replace('.', ',');
}

function average(numbers) {
  if (numbers.length === 0) return null;
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum / numbers.length;
}

function setText(id, value) {
  $('#' + id).textContent = value;
}

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.className = 's';
  setTimeout(() => (el.className = ''), 2200);
}

function fillList(id, rows) {
  $('#' + id).innerHTML = rows.join('');
  const empty = $('#' + id + '-e');
  const wrap = $('#' + id + '-w');
  if (empty) empty.hidden = rows.length > 0;
  if (wrap) wrap.hidden = rows.length === 0;
}

const STATUSES = ['Nincs elkezdve', 'Folyamatban', 'Kész', 'Leadva'];
const BADGE_CLASS = ['b0', 'b1', 'b2', 'b3'];
const ROLES = { student: 'Diák', teacher: 'Tanár', admin: 'Adminisztrátor' };
const GRADE_COLORS = ['var(--er)', 'var(--wa)', '#8a6df1', 'var(--pr)', 'var(--ok)'];

function makeSub(id, taskId, studentId, status, grade, comment) {
  const handedIn = status === 'Leadva';
  return {
    id, taskId, studentId, status, grade,
    comment: comment || '',
    fileName: handedIn ? 'megoldas_' + taskId + '.pdf' : '',
    fileSize: handedIn ? 150000 : 0,
  };
}

function seed() {
  return {
    users: [
      { id: 'u1', name: 'Admin Aranka', email: 'admin@studysync.hu', pass: 'admin123', role: 'admin' },
      { id: 'u2', name: 'Tóth Tamás', email: 'tanar@studysync.hu', pass: 'tanar123', role: 'teacher' },
      { id: 'u5', name: 'Szabó Szilvia', email: 'tanar2@studysync.hu', pass: 'tanar123', role: 'teacher' },
      { id: 'u3', name: 'Kiss Katalin', email: 'diak@studysync.hu', pass: 'diak123', role: 'student' },
      { id: 'u4', name: 'Nagy Norbert', email: 'diak2@studysync.hu', pass: 'diak123', role: 'student' },
      { id: 'u6', name: 'Horváth Hanna', email: 'diak3@studysync.hu', pass: 'diak123', role: 'student' },
    ],
    tasks: [
      { id: 't1', title: 'Webfejlesztés – portfólió oldal', desc: 'Reszponzív HTML/CSS portfólió, zip-ben.', due: inDays(4), teacherId: 'u2' },
      { id: 't2', title: 'Adatbázis ER-diagram', desc: 'Tervezz sémát egy könyvtári rendszerhez (PDF).', due: inDays(1), teacherId: 'u2' },
      { id: 't3', title: 'Projektterv és Eisenhower-mátrix', desc: 'Készíts ütemtervet és B-tervet.', due: inDays(-2), teacherId: 'u2' },
      { id: 't4', title: 'HTML és CSS alapok', desc: 'Statikus bemutatkozó oldal.', due: inDays(-21), teacherId: 'u2' },
      { id: 't5', title: 'JavaScript gyakorlat', desc: 'DOM-kezelés és eseménykezelők.', due: inDays(-12), teacherId: 'u2' },
      { id: 't6', title: 'SQL lekérdezések', desc: 'JOIN, GROUP BY, szűrések.', due: inDays(-7), teacherId: 'u2' },
      { id: 't7', title: 'Irodalom – esszé', desc: 'Egy választott mű elemzése (PDF).', due: inDays(6), teacherId: 'u5' },
    ],
    subs: [
      makeSub('s1', 't3', 'u3', 'Leadva', 88, 'Jó munka!'),
      makeSub('s2', 't4', 'u3', 'Leadva', 72, 'Rendben.'),
      makeSub('s3', 't5', 'u3', 'Leadva', 91, 'Kiváló!'),
      makeSub('s4', 't6', 'u3', 'Leadva', 64, 'Fejleszthető.'),
      makeSub('s5', 't4', 'u4', 'Leadva', 55, 'Elfogadható.'),
      makeSub('s6', 't5', 'u4', 'Leadva', 68, 'Szép előrelépés.'),
      makeSub('s7', 't6', 'u4', 'Leadva', null, ''),
      makeSub('s8', 't3', 'u4', 'Folyamatban', null, ''),
      makeSub('s9', 't4', 'u6', 'Leadva', 95, 'Példás!'),
      makeSub('s10', 't5', 'u6', 'Leadva', 83, 'Nagyon jó.'),
      makeSub('s11', 't6', 'u6', 'Leadva', null, ''),
      makeSub('s12', 't1', 'u3', 'Folyamatban', null, ''),
    ],
  };
}

let db = JSON.parse(localStorage.getItem('studysync2') || 'null') || seed();

function save() {
  localStorage.setItem('studysync2', JSON.stringify(db));
}

let me = null;
let view = 'dash';
let editId = null;
let openId = null;
let filterText = '';
let filterStatus = '';
let sortBy = 'due';

function findUser(id) {
  return db.users.find(u => u.id === id) || { name: '?' };
}

function findTask(id) {
  return db.tasks.find(t => t.id === id);
}

function findSub(taskId, studentId) {
  return db.subs.find(s => s.taskId === taskId && s.studentId === studentId);
}

function statusOf(taskId, studentId) {
  const sub = findSub(taskId, studentId);
  return sub ? sub.status : STATUSES[0];
}

function allStudents() {
  return db.users.filter(u => u.role === 'student');
}

function visibleTasks() {
  if (me.role === 'teacher') return db.tasks.filter(t => t.teacherId === me.id);
  return db.tasks;
}

function gradedSubs(studentId, taskIds) {
  return db.subs.filter(s => {
    if (s.grade == null) return false;
    if (studentId && s.studentId !== studentId) return false;
    if (taskIds && !taskIds.includes(s.taskId)) return false;
    return true;
  });
}

function avgPoints(subs) {
  return average(subs.map(s => s.grade));
}

function avgGrade(subs) {
  return average(subs.map(s => gradeOf(s.grade)));
}

function dueSoon(tasks) {
  return tasks
    .filter(t => t.due >= today() && t.due <= inDays(7))
    .sort((a, b) => a.due.localeCompare(b.due));
}

function barsHtml(items) {
  if (items.length === 0) return '<p class="mu">Még nincs adat.</p>';
  const max = Math.max(1, ...items.map(item => item[1]));
  return items.map(([label, value]) =>
    `<div class="bar"><em>${esc(label)}</em><i style="width:${(value / max) * 60}%"></i><b>${value}</b></div>`
  ).join('');
}

function statusBars(tasks) {
  const students = allStudents();
  return barsHtml(STATUSES.map(status => {
    let count = 0;
    tasks.forEach(t => {
      students.forEach(u => {
        if (statusOf(t.id, u.id) === status) count++;
      });
    });
    return [status, count];
  }));
}

function gradeBars(taskIds) {
  const graded = gradedSubs(null, taskIds);
  return barsHtml([1, 2, 3, 4, 5].map(k =>
    [k + '-es', graded.filter(s => gradeOf(s.grade) === k).length]
  ));
}

function rankRows(taskIds, limit) {
  let list = allStudents().map(u => {
    const graded = gradedSubs(u.id, taskIds);
    const handedIn = db.subs.filter(s =>
      s.studentId === u.id && s.status === 'Leadva' && (!taskIds || taskIds.includes(s.taskId))
    ).length;
    return { name: u.name, handedIn, points: avgPoints(graded), grade: avgGrade(graded) };
  });
  list.sort((a, b) => (b.grade || 0) - (a.grade || 0));
  if (limit) list = list.slice(0, limit);
  return list.map((x, i) =>
    `<tr><td>${i + 1}</td><td>${esc(x.name)}</td><td>${x.handedIn}</td><td>${fmt(x.points)}</td><td><b>${fmt(x.grade)}</b></td></tr>`
  );
}

function renderStudentDash() {
  const open = db.tasks.filter(t => statusOf(t.id, me.id) !== 'Leadva');
  const late = open.filter(t => t.due < today());
  const myGrades = gradedSubs(me.id);

  setText('s-total', db.tasks.length);
  setText('s-open', open.length);
  setText('s-late', late.length);
  setText('s-avgj', fmt(avgGrade(myGrades)));
  setText('s-avgp', fmt(avgPoints(myGrades)));

  $('#s-donut').innerHTML = barsHtml(STATUSES.map(status =>
    [status, db.tasks.filter(t => statusOf(t.id, me.id) === status).length]
  ));

  fillList('s-grades', myGrades.map(s => {
    const task = findTask(s.taskId);
    const g = gradeOf(s.grade);
    return `<tr><td>${esc(task.title)}</td><td>${s.grade}</td>` +
      `<td><b style="color:${GRADE_COLORS[g - 1]}">${g}</b></td><td>${esc(s.comment)}</td></tr>`;
  }));

  fillList('s-up', dueSoon(open).map(t => {
    const status = statusOf(t.id, me.id);
    const badge = BADGE_CLASS[STATUSES.indexOf(status)];
    return `<div class="row sp"><span>${esc(t.title)}</span>` +
      `<span>${t.due} <span class="badge ${badge}">${status}</span></span></div>`;
  }));
}

function renderTeacherDash() {
  const tasks = visibleTasks();
  const taskIds = tasks.map(t => t.id);
  const handedIn = db.subs.filter(s => taskIds.includes(s.taskId) && s.status === 'Leadva');
  const waiting = handedIn.filter(s => s.grade == null);
  const studentCount = allStudents().length;
  const rate = tasks.length && studentCount
    ? Math.round((handedIn.length / (tasks.length * studentCount)) * 100)
    : 0;

  setText('t-total', tasks.length);
  setText('t-sub', handedIn.length);
  setText('t-pend', waiting.length);
  setText('t-rate', rate + '%');
  setText('t-avgj', fmt(avgGrade(gradedSubs(null, taskIds))));

  $('#t-bars').innerHTML = barsHtml(tasks.map(t => {
    const avg = avgPoints(db.subs.filter(s => s.taskId === t.id && s.grade != null));
    return [t.title.slice(0, 16), Math.round(avg || 0)];
  }));
  $('#t-grades').innerHTML = gradeBars(taskIds);
  $('#t-status').innerHTML = statusBars(tasks);

  fillList('t-pl', waiting.map(s =>
    `<div class="row sp"><span>${esc(findUser(s.studentId).name)} – ${esc(findTask(s.taskId).title)}</span>` +
    `<button class="p" data-act="gotask" data-id="${s.taskId}">Értékelés</button></div>`
  ));
  fillList('t-rank', rankRows(taskIds));
  fillList('t-up', dueSoon(tasks).map(t =>
    `<div class="row sp"><span>${esc(t.title)}</span><span>${t.due}</span></div>`
  ));
}

function renderAdminDash() {
  const students = allStudents();
  const teachers = db.users.filter(u => u.role === 'teacher');
  const admins = db.users.filter(u => u.role === 'admin');
  const overdue = db.tasks.filter(t => t.due < today());

  setText('a-student', students.length);
  setText('a-teacher', teachers.length);
  setText('a-admin', admins.length);
  setText('a-tasks', db.tasks.length);
  setText('a-subs', db.subs.length);
  setText('a-avgj', fmt(avgGrade(gradedSubs())));

  $('#a-roles').innerHTML = barsHtml([
    ['Diák', students.length],
    ['Tanár', teachers.length],
    ['Adminisztrátor', admins.length],
  ]);
  $('#a-status').innerHTML = statusBars(db.tasks);
  $('#a-grades').innerHTML = gradeBars();
  $('#a-bars').innerHTML = barsHtml(teachers.map(t =>
    [t.name.split(' ')[0], db.tasks.filter(x => x.teacherId === t.id).length]
  ));

  fillList('a-od', overdue.map(t => {
    const missing = students.filter(u => statusOf(t.id, u.id) !== 'Leadva').length;
    return `<tr><td>${esc(t.title)}</td><td>${esc(findUser(t.teacherId).name)}</td><td>${t.due}</td><td>${missing} diák</td></tr>`;
  }));
  fillList('a-rank', rankRows(null, 5));
}

function renderDash() {
  $('#d-student').hidden = me.role !== 'student';
  $('#d-teacher').hidden = me.role !== 'teacher';
  $('#d-admin').hidden = me.role !== 'admin';

  if (me.role === 'student') renderStudentDash();
  if (me.role === 'teacher') renderTeacherDash();
  if (me.role === 'admin') renderAdminDash();
}

function studentPart(task) {
  const sub = findSub(task.id, me.id);
  const status = statusOf(task.id, me.id);
  const badge = BADGE_CLASS[STATUSES.indexOf(status)];

  const options = STATUSES.map(s =>
    `<option${s === status ? ' selected' : ''}>${s}</option>`
  ).join('');

  let fileText = 'Nincs feltöltött fájl (zip vagy pdf).';
  if (sub && sub.fileName) fileText = '📎 ' + sub.fileName;

  let gradeText = '';
  if (sub && sub.grade != null) gradeText = `Pontszám: ${sub.grade}/100 – ${sub.comment}`;

  return `
    <div class="row mt">
      <div><span class="badge ${badge}">${status}</span></div>
      <select data-act="status" data-id="${task.id}">${options}</select>
      <input type="file" accept=".zip,.pdf" data-act="file" data-id="${task.id}">
    </div>
    <p class="mu">${esc(fileText)}</p>
    <p class="gl">${esc(gradeText)}</p>`;
}

function teacherPart(task) {
  const isOpen = openId === task.id;
  let html = `
    <div class="row mt">
      <button data-act="edit" data-id="${task.id}">Szerkesztés</button>
      <button class="d" data-act="del" data-id="${task.id}">Törlés</button>
      <button data-act="open" data-id="${task.id}">${isOpen ? 'Beadások elrejtése' : 'Beadások'}</button>
    </div>`;

  if (isOpen) {
    const rows = allStudents().map(u => {
      const sub = findSub(task.id, u.id);
      const status = statusOf(task.id, u.id);
      const badge = BADGE_CLASS[STATUSES.indexOf(status)];
      const canGrade = status === 'Leadva';
      const disabled = canGrade ? '' : ' disabled';
      const grade = sub && sub.grade != null ? sub.grade : '';
      const comment = sub ? sub.comment : '';
      const saveButton = canGrade
        ? `<button class="p" data-act="grade" data-id="${task.id}" data-u="${u.id}">Mentés</button>`
        : '';
      return `<tr>
        <td>${esc(u.name)}</td>
        <td><span class="badge ${badge}">${status}</span></td>
        <td>${esc(sub && sub.fileName ? sub.fileName : '–')}</td>
        <td><input type="number" min="0" max="100" class="g sm" value="${grade}"${disabled}></td>
        <td><input class="cm" value="${esc(comment)}"${disabled}></td>
        <td>${saveButton}</td>
      </tr>`;
    }).join('');

    html += `<div class="tw"><table>
      <thead><tr><th>Diák</th><th>Állapot</th><th>Fájl</th><th>Pont</th><th>Megjegyzés</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>`;
  }
  return html;
}

function renderTasks() {
  const isStudent = me.role === 'student';
  const isTeacher = me.role === 'teacher';
  const editing = findTask(editId);
  const search = filterText.toLowerCase();

  $('#tf').hidden = !isTeacher;
  $('#fst').hidden = !isStudent;
  $('#tf-title').textContent = editing ? 'Feladat szerkesztése' : 'Új feladat';
  $('#tf-btn').textContent = editing ? 'Mentés' : 'Létrehozás';
  $('#tf-cancel').hidden = !editing;

  const tasks = visibleTasks()
    .filter(t => (t.title + t.desc).toLowerCase().includes(search))
    .filter(t => !isStudent || !filterStatus || statusOf(t.id, me.id) === filterStatus)
    .sort((a, b) =>
      sortBy === 'due' ? a.due.localeCompare(b.due) : a.title.localeCompare(b.title, 'hu')
    );

  fillList('task-list', tasks.map(task => `
    <div class="card">
      <div class="row sp">
        <div><h3>${esc(task.title)}</h3><span class="mu">${esc(task.desc)}</span></div>
        <span class="${task.due < today() ? 'late' : ''}">Határidő: <b>${task.due}</b></span>
      </div>
      ${isStudent ? studentPart(task) : ''}
      ${isTeacher ? teacherPart(task) : ''}
    </div>`));
}

function renderUsers() {
  fillList('u-rows', db.users.map(u => {
    const deleteButton = u.id !== me.id
      ? `<button class="d" data-act="deluser" data-id="${u.id}">Törlés</button>`
      : '';
    return `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${ROLES[u.role]}</td><td>${deleteButton}</td></tr>`;
  }));
}

function render() {
  $('#login').hidden = !!me;
  $('#shell').hidden = !me;
  if (!me) return;

  $('#who').textContent = me.name + ' · ' + ROLES[me.role];

  const tabs = me.role === 'admin'
    ? [['dash', 'Vezérlőpult'], ['users', 'Felhasználók']]
    : [['dash', 'Vezérlőpult'], ['tasks', 'Feladatok']];
  $('#nav').innerHTML = tabs.map(([key, label]) =>
    `<button data-act="nav" data-v="${key}" class="${view === key ? 'on' : ''}">${label}</button>`
  ).join('');

  ['dash', 'tasks', 'users'].forEach(v => {
    $('#v-' + v).hidden = v !== view;
  });

  if (view === 'dash') renderDash();
  if (view === 'tasks') renderTasks();
  if (view === 'users') renderUsers();
}

function login(email, pass) {
  const user = db.users.find(u => u.email === email.trim().toLowerCase() && u.pass === pass);
  if (!user) {
    $('#err').textContent = 'Hibás e-mail vagy jelszó.';
    return;
  }
  $('#err').textContent = '';
  me = user;
  view = 'dash';
  render();
}

document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));

  if (form.id === 'lf') {
    login(data.email, data.pass);
    return;
  }

  if (form.id === 'tf') {
    if (editId) {
      const task = findTask(editId);
      task.title = data.title;
      task.desc = data.desc;
      task.due = data.due;
      toast('Feladat módosítva');
    } else {
      db.tasks.push({ id: newId(), title: data.title, desc: data.desc, due: data.due, teacherId: me.id });
      toast('Feladat létrehozva');
    }
    editId = null;
    form.reset();
  }

  if (form.id === 'uf') {
    const email = data.email.toLowerCase();
    if (db.users.some(u => u.email === email)) {
      toast('Ez az e-mail már létezik');
      return;
    }
    db.users.push({ id: newId(), name: data.name, email, pass: data.pass, role: data.role });
    toast('Felhasználó hozzáadva');
    form.reset();
  }

  save();
  render();
});

document.addEventListener('click', e => {
  const button = e.target.closest('[data-act]');
  if (!button || button.tagName === 'SELECT' || button.tagName === 'INPUT') return;

  const act = button.dataset.act;
  const id = button.dataset.id;

  if (act === 'demo') {
    login(button.dataset.e, button.dataset.p);
    return;
  }

  if (act === 'nav') {
    view = button.dataset.v;
    editId = null;
  }

  if (act === 'out') {
    me = null;
  }

  if (act === 'gotask') {
    view = 'tasks';
    openId = id;
  }

  if (act === 'edit') {
    editId = id;
    const task = findTask(id);
    const fields = $('#tf').elements;
    fields.title.value = task.title;
    fields.desc.value = task.desc;
    fields.due.value = task.due;
    scrollTo(0, 0);
  }

  if (act === 'cancel') {
    editId = null;
    $('#tf').reset();
  }

  if (act === 'open') {
    openId = openId === id ? null : id;
  }

  if (act === 'del' && confirm('Biztosan törlöd a feladatot és a beadásokat?')) {
    db.tasks = db.tasks.filter(t => t.id !== id);
    db.subs = db.subs.filter(s => s.taskId !== id);
    toast('Törölve');
  }

  if (act === 'deluser' && confirm('Törlöd a felhasználót?')) {
    db.users = db.users.filter(u => u.id !== id);
    db.subs = db.subs.filter(s => s.studentId !== id);
  }

  if (act === 'grade') {
    const row = button.closest('tr');
    const pointsInput = row.querySelector('.g');
    const points = Number(pointsInput.value);
    if (pointsInput.value === '' || points < 0 || points > 100) {
      toast('A pontszám 0–100 között legyen');
      return;
    }
    const sub = findSub(id, button.dataset.u);
    sub.grade = points;
    sub.comment = row.querySelector('.cm').value;
    toast('Értékelés mentve');
  }

  save();
  render();
});

document.addEventListener('change', e => {
  const el = e.target;

  if (el.id === 'fst') {
    filterStatus = el.value;
    renderTasks();
    return;
  }
  if (el.id === 'fso') {
    sortBy = el.value;
    renderTasks();
    return;
  }

  const act = el.dataset.act;
  if (act !== 'status' && act !== 'file') return;

  const taskId = el.dataset.id;
  let sub = findSub(taskId, me.id);
  if (!sub) {
    sub = { id: newId(), taskId, studentId: me.id, status: STATUSES[0], fileName: '', fileSize: 0, grade: null, comment: '' };
    db.subs.push(sub);
  }

  if (act === 'status') {
    if (el.value === 'Leadva' && !sub.fileName) {
      toast('Leadás előtt tölts fel egy fájlt!');
      render();
      return;
    }
    sub.status = el.value;
  }

  if (act === 'file') {
    const file = el.files[0];
    if (!file) return;
    if (!/\.(zip|pdf)$/i.test(file.name)) {
      toast('Csak zip vagy pdf engedélyezett');
      return;
    }
    sub.fileName = file.name;
    sub.fileSize = file.size;
    if (sub.status === STATUSES[0]) sub.status = STATUSES[1];
    toast('Fájl csatolva');
  }

  save();
  render();
});

document.addEventListener('input', e => {
  if (e.target.id === 'q') {
    filterText = e.target.value;
    renderTasks();
  }
});

render();
