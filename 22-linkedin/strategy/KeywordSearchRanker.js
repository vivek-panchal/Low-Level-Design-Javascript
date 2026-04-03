/**
 * Simple relevance: count normalized substring hits across fields (interview stand-in for Elasticsearch).
 */
export class KeywordSearchRanker {
  static scoreUser(user, query) {
    if (!query) return 1;
    const q = query.toLowerCase();
    let s = 0;
    const fields = [user.name, user.profile.headline, user.profile.summary];
    for (const f of fields) {
      if (f && f.toLowerCase().includes(q)) s += 3;
    }
    for (const sk of user.profile.skills) {
      if (sk.name.toLowerCase().includes(q)) s += 2;
    }
    for (const e of user.profile.experiences) {
      if (`${e.title} ${e.company}`.toLowerCase().includes(q)) s += 1;
    }
    return s;
  }

  static scoreJob(job, query) {
    if (!query) return 1;
    const q = query.toLowerCase();
    let s = 0;
    const blob = `${job.title} ${job.description} ${job.requirements} ${job.location}`.toLowerCase();
    if (blob.includes(q)) s += 5;
    return s;
  }
}
