export class Profile {
  constructor() {
    this.pictureUrl = '';
    this.headline = '';
    this.summary = '';
    /** @type {import('./Experience.js').Experience[]} */
    this.experiences = [];
    /** @type {import('./Education.js').Education[]} */
    this.educations = [];
    /** @type {import('./Skill.js').Skill[]} */
    this.skills = [];
  }

  patch(p) {
    if (p.pictureUrl != null) this.pictureUrl = p.pictureUrl;
    if (p.headline != null) this.headline = p.headline;
    if (p.summary != null) this.summary = p.summary;
  }
}
