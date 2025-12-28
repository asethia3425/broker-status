import { auth, db } from './firebase-config.js';
import { 
    onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
    signOut, RecaptchaVerifier, signInWithPhoneNumber, updateProfile
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let confirmationResult = null;

// --- AUTH UI TOGGLE ---
window.toggleAuth = (view) => {
    document.getElementById('login-view').classList.toggle('hidden', view === 'signup');
    document.getElementById('signup-view').classList.toggle('hidden', view === 'login');
};

// --- REGISTRATION FLOW (OTP + PASSWORD + NAME) ---
window.sendRegistrationOTP = async () => {
    const phone = document.getElementById('reg-phone').value;
    if(!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {'size': 'invisible'});
    }
    try {
        confirmationResult = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
        document.getElementById('signup-step-1').classList.add('hidden');
        document.getElementById('signup-step-2').classList.remove('hidden');
    } catch (err) { alert(err.message); }
};

window.verifyAndCreateAccount = async () => {
    const otp = document.getElementById('reg-otp').value;
    const name = document.getElementById('reg-name').value;
    const phone = document.getElementById('reg-phone').value;
    const pw = document.getElementById('reg-pw').value;

    try {
        // 1. Verify OTP
        const result = await confirmationResult.confirm(otp);
        const user = result.user;

        // 2. We use a 'Shadow Email' to allow Phone+Password login securely
        const shadowEmail = `${phone.replace('+', '')}@grainbroker.com`;
        
        // 3. Link password by creating the email credential
        await createUserWithEmailAndPassword(auth, shadowEmail, pw);
        await updateProfile(auth.currentUser, { displayName: name });

        // 4. Store profile in Firestore
        await setDoc(doc(db, "users", auth.currentUser.uid), {
            name: name,
            phone: phone,
            role: 'broker'
        });

        alert("Account Created!");
    } catch (err) { alert("Registration Error: " + err.message); }
};

// --- LOGIN FLOW (PHONE + PASSWORD ONLY) ---
window.handleLogin = async () => {
    const phone = document.getElementById('login-phone').value;
    const pw = document.getElementById('login-pw').value;
    // Map phone to shadow email
    const shadowEmail = `${phone.replace('+', '')}@grainbroker.com`;

    try {
        await signInWithEmailAndPassword(auth, shadowEmail, pw);
    } catch (err) { alert("Invalid Phone or Password"); }
};

window.handleLogout = () => signOut(auth);

// --- SESSION & VIEW CONTROL ---
onAuthStateChanged(auth, async (user) => {
    if (user) {
        document.getElementById('auth-screen').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');
        document.getElementById('user-display').innerText = user.displayName || user.phoneNumber;
        showView('history');
    } else {
        document.getElementById('auth-screen').classList.remove('hidden');
        document.getElementById('main-app').classList.add('hidden');
    }
});

window.showView = (view) => {
    // Logic for rendering New Booking, Add Client, History...
    document.querySelectorAll('.nav-menu li').forEach(li => li.classList.remove('active-nav'));
    document.getElementById(`nav-${view}`).classList.add('active-nav');
    document.getElementById('view-title').innerText = view.replace('-', ' ').toUpperCase();
    
    const root = document.getElementById('app-root');
    if(view === 'add-client') root.innerHTML = `<h3>Client Form Here</h3>`; // Replace with actual form
    if(view === 'new-booking') root.innerHTML = `<h3>Booking Form Here</h3>`; // Replace with actual form
    if(view === 'history') root.innerHTML = `<h3>Booking History Table Here</h3>`; // Replace with actual table
};