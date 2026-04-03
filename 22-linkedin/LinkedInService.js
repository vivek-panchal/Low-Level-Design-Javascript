import { User } from './entities/User.js';
import { Experience } from './entities/Experience.js';
import { Education } from './entities/Education.js';
import { Skill } from './entities/Skill.js';
import { Message } from './entities/Message.js';
import { ConnectionRequest } from './entities/ConnectionRequest.js';
import { JobPosting } from './entities/JobPosting.js';
import { Notification } from './entities/Notification.js';
import { ConnectionRequestStatus } from './enums/ConnectionRequestStatus.js';
import { NotificationType } from './enums/NotificationType.js';
import { UserRepository } from './repository/UserRepository.js';
import { ConnectionRequestRepository } from './repository/ConnectionRequestRepository.js';
import { JobRepository } from './repository/JobRepository.js';
import { NotificationRepository } from './repository/NotificationRepository.js';
import { KeywordSearchRanker } from './strategy/KeywordSearchRanker.js';

export class LinkedInService {
  static #instance;

  static getInstance() {
    if (!LinkedInService.#instance) LinkedInService.#instance = new LinkedInService();
    return LinkedInService.#instance;
  }

  static resetInstance() {
    LinkedInService.#instance = undefined;
    UserRepository.resetInstance();
    ConnectionRequestRepository.resetInstance();
    JobRepository.resetInstance();
    NotificationRepository.resetInstance();
  }

  constructor() {
    this.userRepo = UserRepository.getInstance();
    this.connRepo = ConnectionRequestRepository.getInstance();
    this.jobRepo = JobRepository.getInstance();
    this.notifRepo = NotificationRepository.getInstance();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerUser(name, email, password) {
    if (!name || !email || !password) throw new Error('name, email, password required');
    if (this.userRepo.getByEmail(email)) throw new Error('Email already registered');
    const u = new User(this.id('u'), name, email, password);
    this.userRepo.save(u);
    return u;
  }

  login(email, password) {
    const u = this.userRepo.getByEmail(email);
    if (!u || u.password !== password) throw new Error('Invalid credentials');
    return { userId: u.id, token: `tok_${u.id}` };
  }

  updateProfile(userId, patch) {
    const u = this.#mustUser(userId);
    u.profile.patch(patch || {});
    return u.profile;
  }

  addExperience(userId, { title, company, startYear, endYear, description }) {
    const u = this.#mustUser(userId);
    const exp = new Experience(this.id('exp'), title, company, startYear, endYear, description);
    u.profile.experiences.push(exp);
    return exp;
  }

  addEducation(userId, { school, degree, field, year }) {
    const u = this.#mustUser(userId);
    const ed = new Education(this.id('edu'), school, degree, field, year);
    u.profile.educations.push(ed);
    return ed;
  }

  addSkill(userId, name) {
    const u = this.#mustUser(userId);
    const sk = new Skill(this.id('sk'), name);
    u.profile.skills.push(sk);
    return sk;
  }

  sendConnectionRequest(fromUserId, toUserId) {
    const from = this.#mustUser(fromUserId);
    const to = this.#mustUser(toUserId);
    if (from.id === to.id) throw new Error('Cannot connect to self');
    if (from.connectionIds.has(to.id)) throw new Error('Already connected');
    const dup = this.connRepo.findPendingBetween(from.id, to.id);
    if (dup) return dup;

    const req = new ConnectionRequest(this.id('cr'), from.id, to.id);
    this.connRepo.save(req);
    this.#notify(
      to.id,
      NotificationType.CONNECTION_REQUEST,
      `${from.name} sent a connection request`,
      { requestId: req.id, fromUserId: from.id }
    );
    return req;
  }

  respondToConnectionRequest(userId, requestId, accept) {
    const req = this.connRepo.getById(requestId);
    if (!req) throw new Error('Request not found');
    if (req.toUserId !== userId) throw new Error('Not authorized');
    if (req.status !== ConnectionRequestStatus.PENDING) throw new Error('Already handled');

    const from = this.#mustUser(req.fromUserId);
    const to = this.#mustUser(req.toUserId);

    if (accept) {
      req.accept();
      from.connectionIds.add(to.id);
      to.connectionIds.add(from.id);
      this.#notify(
        from.id,
        NotificationType.CONNECTION_ACCEPTED,
        `${to.name} accepted your connection`,
        { requestId: req.id }
      );
    } else {
      req.decline();
    }
    return req;
  }

  listConnections(userId) {
    const u = this.#mustUser(userId);
    return [...u.connectionIds].map((id) => this.#publicUser(this.#mustUser(id)));
  }

  sendMessage(fromUserId, toUserId, content) {
    if (!content) throw new Error('Message content required');
    const from = this.#mustUser(fromUserId);
    const to = this.#mustUser(toUserId);
    if (!from.connectionIds.has(to.id)) throw new Error('Messaging requires connection');
    const msg = new Message(this.id('msg'), from.id, to.id, content);
    from.sent.push(msg);
    to.inbox.push(msg);
    this.#notify(to.id, NotificationType.MESSAGE, `New message from ${from.name}`, { messageId: msg.id });
    return msg;
  }

  getInbox(userId) {
    this.#mustUser(userId);
    const u = this.userRepo.getById(userId);
    return [...u.inbox].sort((a, b) => b.timestamp - a.timestamp);
  }

  getSent(userId) {
    this.#mustUser(userId);
    const u = this.userRepo.getById(userId);
    return [...u.sent].sort((a, b) => b.timestamp - a.timestamp);
  }

  postJob(employerUserId, { title, description, requirements, location }) {
    this.#mustUser(employerUserId);
    if (!title || !description) throw new Error('title and description required');
    const job = new JobPosting(this.id('job'), employerUserId, title, description, requirements ?? '', location ?? '');
    this.jobRepo.save(job);
    for (const u of this.userRepo.listAll()) {
      if (u.id === employerUserId) continue;
      this.#notify(u.id, NotificationType.JOB_POSTED, `New job: ${title}`, { jobId: job.id });
    }
    return job;
  }

  searchUsers(viewerId, query, limit = 20) {
    this.#mustUser(viewerId);
    const scored = this.userRepo
      .listAll()
      .filter((u) => u.id !== viewerId)
      .map((u) => ({ u, score: KeywordSearchRanker.scoreUser(u, query) }))
      .filter((x) => x.score > 0 || !query)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => ({ ...this.#publicUser(x.u), relevanceScore: x.score }));
    return scored;
  }

  searchJobs(query, { location } = {}, limit = 20) {
    let jobs = this.jobRepo.listAll();
    if (location) {
      const l = location.toLowerCase();
      jobs = jobs.filter((j) => j.location.toLowerCase().includes(l));
    }
    return jobs
      .map((j) => ({ j, score: KeywordSearchRanker.scoreJob(j, query) }))
      .filter((x) => x.score > 0 || !query)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => ({ jobId: x.j.id, title: x.j.title, location: x.j.location, score: x.score }));
  }

  applyToJob(userId, jobId) {
    const u = this.#mustUser(userId);
    const job = this.jobRepo.getById(jobId);
    if (!job) throw new Error('Job not found');
    if (job.applicantIds.includes(u.id)) throw new Error('Already applied');
    job.applicantIds.push(u.id);
    const emp = this.#mustUser(job.employerUserId);
    this.#notify(
      emp.id,
      NotificationType.JOB_APPLICATION,
      `${u.name} applied to ${job.title}`,
      { jobId, applicantId: u.id }
    );
    return job;
  }

  getNotifications(userId) {
    this.#mustUser(userId);
    return this.notifRepo.listForUser(userId);
  }

  getUserProfile(viewerId, targetUserId) {
    this.#mustUser(viewerId);
    const target = this.#mustUser(targetUserId);
    return this.#publicUser(target, true);
  }

  listUsers() {
    return this.userRepo.listAll().map((u) => ({ id: u.id, name: u.name, email: u.email }));
  }

  #mustUser(id) {
    const u = this.userRepo.getById(id);
    if (!u) throw new Error('User not found');
    return u;
  }

  #publicUser(u, fullProfile = false) {
    const base = { id: u.id, name: u.name, headline: u.profile.headline };
    if (!fullProfile) return base;
    return {
      ...base,
      profile: {
        pictureUrl: u.profile.pictureUrl,
        headline: u.profile.headline,
        summary: u.profile.summary,
        experiences: u.profile.experiences,
        educations: u.profile.educations,
        skills: u.profile.skills
      },
      connectionCount: u.connectionIds.size
    };
  }

  #notify(userId, type, content, payload) {
    this.notifRepo.add(new Notification(this.id('n'), userId, type, content, payload));
  }
}
