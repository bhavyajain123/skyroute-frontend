
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserRound, Mail, Phone, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  getUserProfile,
  updateUserProfile,
  type UserProfile,
} from '../services/userService.ts';
import './Details.css';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getUserProfile();
        setProfile(data);
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setPhone(data.phone || '');
        setProfileImage(data.profileImage || '');
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unable to load profile';

        setError(errorMessage);

        if (
          errorMessage.toLowerCase().includes('login') ||
          errorMessage.toLowerCase().includes('token') ||
          errorMessage.toLowerCase().includes('unauthorized')
        ) {
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      setSaving(true);

      const updated = await updateUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(profileImage.trim()
          ? { profileImage: profileImage.trim() }
          : {}),
      });

      setProfile(updated);
      setFirstName(updated.firstName || '');
      setLastName(updated.lastName || '');
      setPhone(updated.phone || '');
      setProfileImage(updated.profileImage || '');

      const storedUser = localStorage.getItem('skyroute-user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        localStorage.setItem(
          'skyroute-user',
          JSON.stringify({
            ...parsedUser,
            firstName: updated.firstName,
            lastName: updated.lastName,
            name: `${updated.firstName} ${updated.lastName}`.trim(),
            phone: updated.phone,
          })
        );
      }

      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update profile'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="eyebrow">ACCOUNT SETTINGS</div>
        <h1>
          Your <span>profile.</span>
        </h1>

        {loading ? (
          <p>Loading profile...</p>
        ) : (
          <section className="panel profile">
            <UserRound size={35} />

            <div>
              <h2>
                {profile
                  ? `${profile.firstName} ${profile.lastName}`
                  : user?.name || 'Traveller'}
              </h2>
              <p>
                <Mail size={15} /> {profile?.email || user?.email}
              </p>
              <p>
                <Phone size={15} /> {profile?.phone || 'Phone not added'}
              </p>
            </div>

            <Link to="/my-bookings" className="outline-button">
              My bookings
            </Link>
          </section>
        )}

        {!loading && (
          <section className="panel profile-edit">
            <h2>Edit profile</h2>

            {error && <p style={{ color: 'red' }}>{error}</p>}
            {message && <p style={{ color: 'green' }}>{message}</p>}


<form onSubmit={handleSave} className="profile-form">
  <div className="profile-field">
    <label>First name</label>
    <input
      value={firstName}
      onChange={(e) => setFirstName(e.target.value)}
      required
      minLength={2}
      maxLength={60}
    />
  </div>

  <div className="profile-field">
    <label>Last name</label>
    <input
      value={lastName}
      onChange={(e) => setLastName(e.target.value)}
      required
      minLength={2}
      maxLength={60}
    />
  </div>

  <div className="profile-field">
    <label>Email</label>
    <input
      value={profile?.email || user?.email || ''}
      readOnly
    />
  </div>

  <div className="profile-field">
    <label>Phone</label>
    <input
      value={phone}
      onChange={(e) => setPhone(e.target.value)}
      placeholder="Enter phone number"
    />
  </div>

  <div className="profile-field">
    <label>Profile image URL</label>
    <input
      value={profileImage}
      onChange={(e) => setProfileImage(e.target.value)}
      placeholder="https://example.com/photo.jpg"
    />
  </div>

  <div className="profile-submit">
    <button type="submit" disabled={saving}>
      <Save size={16} />
      {saving ? 'Saving...' : 'Save changes'}
    </button>
  </div>
</form>

          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
