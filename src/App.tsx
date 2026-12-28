import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User, sendEmailVerification } from 'firebase/auth';
import { auth } from './firebase';
import { LoginPage } from './components/LoginPage';
import { MapView } from './components/MapView';
import { CityDashboard } from './components/CityDashboard';
import { TripPlanner } from './components/TripPlanner';
import { About } from './components/About';
import { MyReviews } from './components/MyReviews';
import { ElevatorInfo } from './components/ElevatorInfo';
import { DayPlanner } from './components/DayPlanner';
import { Footer } from './components/Footer';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showDashboard, setShowDashboard] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentCity, setCurrentCity] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const API = import.meta.env.VITE_API_URL || '';

  const handleResend = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setVerifyMsg('Verification email sent. Check your inbox and spam.');
    } catch (_e) {
      setVerifyMsg('Please wait a minute before requesting another email.');
    }
  };

  const handleRestore = async () => {
    if (!user) return;
    await fetch(API + '/api/users/' + user.uid + '/restore', { method: 'POST' });
    setUserProfile({ ...userProfile, is_deleted: false });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !currentUser.emailVerified) {
        try { await currentUser.reload(); } catch (_e) {}
      }
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        try {
          const profileRes = await fetch((import.meta.env.VITE_API_URL || '') + '/api/users/' + currentUser.uid);
          if (profileRes.ok) {
            const profile = await profileRes.json();
            setUserProfile(profile);
          }
        } catch (_e) {}
      } else {
        setUserProfile(null);
      }
    });
    return unsubscribe;
  }, []);

  if (authLoading) return <p style={{ padding: '20px' }}>Loading...</p>;
  if (!user) return <LoginPage />;

  if (userProfile?.is_deleted) {
    return (
      <div style={{ maxWidth: '420px', margin: '80px auto', padding: '24px', textAlign: 'center',
        fontFamily: 'Poppins, Arial, sans-serif', backgroundColor: 'white', borderRadius: '8px' }}>
        <h2 style={{ color: '#006978' }}>Welcome back</h2>
        <p style={{ fontSize: '14px', color: '#555' }}>
          This account was deleted. Restore it to get your profile and reviews back.
        </p>
        <button onClick={handleRestore}
          style={{ padding: '10px 20px', backgroundColor: '#00ACC1', color: 'white', border: 'none',
            borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', marginRight: '8px' }}>
          Restore account
        </button>
        <button onClick={() => auth.signOut()}
          style={{ padding: '10px 20px', backgroundColor: 'transparent', color: '#00ACC1',
            border: '1px solid #00ACC1', borderRadius: '4px', cursor: 'pointer' }}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Poppins, Arial, sans-serif', minHeight: '200vh', backgroundColor: '#E0F7FA' }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#00ACC1', color: 'white',
        padding: '18px 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
      }}>
        <div
          onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <img src="/logo.png" alt="Accessibility Tracker logo" style={{ height: "64px", width: "auto", objectFit: "contain" }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(16px, 4vw, 22px)', fontWeight: 'bold' }}>
            Accessibility Tracker
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '6px 12px',
              backgroundColor: location.pathname === '/' ? 'white' : 'transparent',
              color: location.pathname === '/' ? '#F06292' : 'white',
              border: '1px solid rgba(255,255,255,0.5)',
              borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold',
              fontSize: 'clamp(11px, 2.5vw, 14px)'
            }}
            /* #F06292*/
          >
            Map
          </button>


          <button
            onClick={() => navigate('/my-reviews')}
            style={{
              padding: '6px 12px',
              backgroundColor: location.pathname === '/my-reviews' ? 'white' : 'transparent',
              color: location.pathname === '/my-reviews' ? '#F06292' : 'white',
              border: '1px solid rgba(255,255,255,0.5)',
              borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold',
              fontSize: 'clamp(11px, 2.5vw, 14px)'
            }}
          >
            My Reviews
          </button>
          <button
            onClick={() => navigate('/about')}
            style={{
              padding: '6px 12px',
              backgroundColor: location.pathname === '/about' ? 'white' : 'transparent',
              color: location.pathname === '/about' ? '#F06292' : 'white',
              border: '1px solid rgba(255,255,255,0.5)',
              borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold',
              fontSize: 'clamp(11px, 2.5vw, 14px)'
            }}
          >
            About
          </button>
          <button
            onClick={() => auth.signOut()}
            style={{
              padding: '6px 12px', backgroundColor: 'transparent',
              color: 'white', border: '1px solid rgba(255,255,255,0.5)',
              borderRadius: '4px', cursor: 'pointer',
              fontSize: 'clamp(11px, 2.5vw, 14px)'
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      {false && !user?.emailVerified && (
        <div style={{ backgroundColor: '#070707ff', color: '#6D4C00', padding: '10px 16px',
          fontSize: '13px', textAlign: 'center' }}>
          Please verify your email to submit reviews. {verifyMsg ?? 'Check your inbox (and spam).'}{' '}
          <button onClick={handleResend}
            style={{ background: 'none', border: 'none', color: '#006978', textDecoration: 'underline',
              cursor: 'pointer', marginLeft: '12px', fontSize: '13px', fontFamily: 'inherit' }}>
            Resend
          </button>
          <button onClick={async () => { await user?.reload(); window.location.reload(); }}
            style={{ background: 'none', border: 'none', color: '#006978', textDecoration: 'underline',
              cursor: 'pointer', marginLeft: '12px', fontSize: '13px', fontFamily: 'inherit' }}>
            I've verified
          </button>
        </div>
      )}

      {/* Routes */}
      <div style={{ padding: '12px', maxWidth: '1200px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<MapView onCitySearch={setCurrentCity} userProfile={userProfile} />} />
          <Route path="/trip-planner" element={<TripPlanner user={user} />} />
          <Route path="/trip-planner/share/:shareId" element={<TripPlanner user={user} />} />
          <Route path="/about" element={<About />} />
          <Route path="/my-reviews" element={<MyReviews />} />
          <Route path="/elevators" element={<ElevatorInfo />} />
          <Route path="/day-planner" element={<DayPlanner />} />
          <Route path="/day-planner/share/:shareId" element={<DayPlanner />} />
        </Routes>
      </div>

      {showDashboard && <CityDashboard onClose={() => setShowDashboard(false)} city={currentCity} />}
      <Footer />
    </div>
  );
}

export default App;
