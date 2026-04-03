# Course registration system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — course registration](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/course-registration-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/courseregistrationsystem).

**Courses** with **capacity**, **students**, **register** / **drop**, **search** by keyword, **observer** hook (`subscribe`) for enrollment events — in-process stand-in for UI refresh.

---

## 1. Problem statement

Add courses and students; **register** if seats remain and not already enrolled; **duplicate** check before **full** check; list student’s courses; search catalog.

---

## 2. Diagrams

```mermaid
flowchart TB
  CRS[CourseRegistrationSystem]
  CRS --> C[Map courses by code]
  CRS --> S[Map students]
  CRS --> O[observers]
```

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class CourseRegistrationSystem {
    +registerForCourse()
    +searchCourses()
    +getStudentCourses()
    +subscribe()
  }
  class Course {
    +code
    +maxEnrollment
    +enrolledCount
  }
  class Student {
    +registeredCodes
  }
  CourseRegistrationSystem --> Course
  CourseRegistrationSystem --> Student
```

---

## 3. Commands

```bash
cd interviews/33-course-registration-system
npm run demo
npm start
```

---

## 4. File reference

| File | Role |
|------|------|
| `CourseRegistrationSystem.js` | Facade |
| `entities/Student.js`, `Course.js` | Domain |
| `demo.mjs` / `index.js` | Demo + REPL |

---

## 5. Talk track (~60s)

“**Course code** is the natural key. I increment **enrolledCount** only after **duplicate registration** check so a student doesn’t burn the last seat. **`subscribe`** is a tiny **observer** list for ‘seats left’ UI. Production uses **transactions** or **`SELECT … FOR UPDATE`** on the course row for concurrency.”

---

Personal practice — adapt freely.
