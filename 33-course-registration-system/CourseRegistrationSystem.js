import { Student } from './entities/Student.js';
import { Course } from './entities/Course.js';

export class CourseRegistrationSystem {
  static #instance;

  static getInstance() {
    if (!CourseRegistrationSystem.#instance) CourseRegistrationSystem.#instance = new CourseRegistrationSystem();
    return CourseRegistrationSystem.#instance;
  }

  static resetInstance() {
    CourseRegistrationSystem.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Course>} */
    this.courses = new Map();
    /** @type {Map<string, Student>} */
    this.students = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
    this.observers = [];
  }

  addCourse(code, name, instructor, maxEnrollment) {
    if (this.courses.has(code)) throw new Error('Course code exists');
    const c = new Course(code, name, instructor, maxEnrollment);
    this.courses.set(code, c);
    return c;
  }

  registerStudent(name, email) {
    const s = new Student(this.id('stu'), name, email);
    this.students.set(s.id, s);
    return s;
  }

  searchCourses({ keyword, codePrefix } = {}) {
    return [...this.courses.values()].filter((c) => {
      if (codePrefix && !c.code.toLowerCase().startsWith(codePrefix.toLowerCase())) return false;
      if (keyword) {
        const k = keyword.toLowerCase();
        if (!c.name.toLowerCase().includes(k) && !c.code.toLowerCase().includes(k)) return false;
      }
      return true;
    });
  }

  registerForCourse(studentId, courseCode) {
    const s = this.#stu(studentId);
    const c = this.#course(courseCode);
    if (s.registeredCodes.includes(courseCode)) throw new Error('Already registered');
    if (c.seatsLeft() <= 0) throw new Error('Course full');
    c.enrolledCount++;
    s.registeredCodes.push(courseCode);
    this.#notify({ type: 'ENROLL', studentId, courseCode, seatsLeft: c.seatsLeft() });
    return { student: s.id, course: c.code, enrolled: c.enrolledCount };
  }

  dropCourse(studentId, courseCode) {
    const s = this.#stu(studentId);
    const c = this.#course(courseCode);
    const i = s.registeredCodes.indexOf(courseCode);
    if (i < 0) throw new Error('Not registered');
    s.registeredCodes.splice(i, 1);
    c.enrolledCount--;
    this.#notify({ type: 'DROP', studentId, courseCode, seatsLeft: c.seatsLeft() });
    return c;
  }

  getStudentCourses(studentId) {
    const s = this.#stu(studentId);
    return s.registeredCodes.map((code) => this.courses.get(code)).filter(Boolean);
  }

  subscribe(fn) {
    this.observers.push(fn);
  }

  #notify(evt) {
    for (const fn of this.observers) {
      try {
        fn(evt);
      } catch {
        /* demo */
      }
    }
  }

  #stu(id) {
    const x = this.students.get(id);
    if (!x) throw new Error('Student not found');
    return x;
  }

  #course(code) {
    const x = this.courses.get(code);
    if (!x) throw new Error('Course not found');
    return x;
  }
}
