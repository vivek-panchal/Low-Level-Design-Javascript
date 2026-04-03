export class User {
  constructor(id, name, email, password) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.bio = '';
    this.profilePicture = '';
    this.friendIds = new Set();
    this.createdAt = new Date();
  }

  updateProfile({ bio, profilePicture }) {
    if (typeof bio === 'string') this.bio = bio;
    if (typeof profilePicture === 'string') this.profilePicture = profilePicture;
  }
}

