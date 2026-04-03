export class Experience {
  constructor(id, title, company, startYear, endYear, description) {
    this.id = id;
    this.title = title;
    this.company = company;
    this.startYear = startYear;
    this.endYear = endYear;
    this.description = description ?? '';
  }
}
