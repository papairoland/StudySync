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

