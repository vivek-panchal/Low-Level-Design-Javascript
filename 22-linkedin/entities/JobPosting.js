export class JobPosting {
  constructor(id, employerUserId, title, description, requirements, location) {
    this.id = id;
    this.employerUserId = employerUserId;
    this.title = title;
    this.description = description;
    this.requirements = requirements;
    this.location = location;
    this.postedAt = Date.now();
    /** @type {string[]} applicant user ids */
    this.applicantIds = [];
  }
}
