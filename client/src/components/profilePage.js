import '../stylesheets/profilePage.css';

export default function ProfilePage({ user }) {
  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year:  'numeric',
    month: 'long',
    day:   'numeric',
  });

  return (
    <div className="profile-page">
      <h2 className="profile-display-name">{user.displayName}</h2>

      <div className="profile-detail">
        <span className="profile-label">Email: </span>
        <span className="profile-value">{user.email}</span>
      </div>

      <div className="profile-detail">
        <span className="profile-label">Member since: </span>
        <span className="profile-value">{memberSince}</span>
      </div>

      <div className="profile-detail">
        <span className="profile-label">Reputation: </span>
        <span className="profile-value">{user.reputation}</span>
      </div>
    </div>
  );
}