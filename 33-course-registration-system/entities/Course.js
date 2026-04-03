export class Course {
  constructor(code, name, instructor, maxEnrollment) {
    this.code = code;
    this.name = name;
    this.instructor = instructor;
    this.maxEnrollment = maxEnrollment;
    this.enrolledCount = 0;
  }

  seatsLeft() {
    return this.maxEnrollment - this.enrolledCount;
  }
}
