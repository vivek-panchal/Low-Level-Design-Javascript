import readline from 'readline';
import { CourseRegistrationSystem } from './CourseRegistrationSystem.js';

async function main() {
  let r = CourseRegistrationSystem.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('CourseReg: course code name instructor cap | stu name email | enroll stu code | list stu | search kw | reset | q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        CourseRegistrationSystem.resetInstance();
        r = CourseRegistrationSystem.getInstance();
        console.log('ok\n');
      } else if (p[0] === 'course')
        console.log(r.addCourse(p[1], p.slice(2, -2).join(' '), p.at(-2), +p.at(-1)), '\n');
      else if (p[0] === 'stu') console.log(r.registerStudent(p[1], p[2]), '\n');
      else if (p[0] === 'enroll') console.log(r.registerForCourse(p[1], p[2]), '\n');
      else if (p[0] === 'list') console.log(r.getStudentCourses(p[1]), '\n');
      else if (p[0] === 'search') console.log(r.searchCourses({ keyword: p.slice(1).join(' ') }), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
