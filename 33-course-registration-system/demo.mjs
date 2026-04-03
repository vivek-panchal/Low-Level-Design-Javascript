import { CourseRegistrationSystem } from './CourseRegistrationSystem.js';

CourseRegistrationSystem.resetInstance();
const r = CourseRegistrationSystem.getInstance();
r.addCourse('CS101', 'Intro CS', 'Prof A', 2);
const s1 = r.registerStudent('U1', 'u1@x.edu');
const s2 = r.registerStudent('U2', 'u2@x.edu');
console.log(r.registerForCourse(s1.id, 'CS101'));
console.log(r.registerForCourse(s2.id, 'CS101'));
try {
  r.registerForCourse(s1.id, 'CS101');
} catch (e) {
  console.log('dup', e.message);
}
try {
  const s3 = r.registerStudent('U3', 'u3@x.edu');
  r.registerForCourse(s3.id, 'CS101');
} catch (e) {
  console.log('full', e.message);
}
console.log('search', r.searchCourses({ keyword: 'Intro' }));
