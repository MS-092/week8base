import { StyleSheet, View, Button, TextInput, SafeAreaView, Text } from 'react-native';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, deleteUser } from 'firebase/auth';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { app } from '../../firebase';
import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';

// Helper — safe to call anywhere
async function logAnalyticsEvent(eventName: string, params?: object) {
  const supported = await isSupported();
  if (supported) {
    const analytics = getAnalytics(app);
    logEvent(analytics, eventName, params);
  }
}

// Initialize Firestore
const db = getFirestore(app);
// Initialize the Firebase auth instance
const auth = getAuth(app);

export default function HomeScreen() {

  const [loginout, setloginout] = useState('Login');
  const [created, setCreate] = useState('Create');
  const [password, setpassword] = useState('password');
  const [email, setEmail] = useState('email@mail.com');
  const [message, setMessage] = useState('');

  let n = 0;

  // debug is its own standalone function + firestore database
  async function debug(tag: string, str: string) {
    console.log(tag + " No. " + n.toString(), str);
    n++;

    try {
      const docRef = await addDoc(collection(db, "debug"), {
        tag: tag,
        string: str,
        number: n,
        timestamp: new Date().toISOString(),
      });
      console.log("Firestore doc written:", docRef.id);
    } catch (e) {
      console.log("Firestore error:", e);
    }
  }

  // All handlers are now at the correct level inside HomeScreen

  // Sign in (login)
  const handleLogin = () => {
    logAnalyticsEvent('login_attempt', { email: email });
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        debug("Login", user.email ?? "");
        setloginout("Logged In");
        setMessage("Login successful!");
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        debug("Login Error", errorMessage);
        setMessage("Login unsuccessful: " + errorCode);
      });
  };

  // Sign up (create account)
  const handleCreateAccount = () => {
    logAnalyticsEvent('create_account_attempt', { email: email });
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        debug("Create", user.email ?? "");
        setCreate("Created!");
        setMessage("Account created successfully!");
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        debug("Create Error", errorMessage);
        setMessage("Create unsuccessful: " + errorCode);
      });
  };

  // Sign out (logout)
  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        debug("Logout", "Signed out");
        setloginout("Login");
        setMessage("Logged out successfully");
      })
      .catch((error) => {
        debug("Logout Error", error.message);
        setMessage("Sign out unsuccessful");
      });
  };

  // Delete account
  const handleDeleteAccount = () => {
    logAnalyticsEvent('delete_account_attempt', { email: email });
    const user = auth.currentUser;
    if (!user) return; // guard: no user logged in

    deleteUser(user)
      .then(() => {
        debug("Delete", "Account deleted");
        setMessage("Account deleted");
        setloginout("Login");
      })
      .catch((error) => {
        debug("Delete Error", error.message);
        setMessage("Delete unsuccessful");
      });
  };

  // return is now correctly inside HomeScreen, not inside debug
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.header}>
        <View style={styles.colContainer}>

          <View style={styles.rowContainer}>
            <Text>{loginout}</Text>
            <Text>{created}</Text>
          </View>

          {/* Message feedback */}
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.rowContainer}>
            <TextInput
              style={styles.sUser}
              onChangeText={setEmail}
              value={email}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.sUser}
              secureTextEntry={true}
              onChangeText={setpassword}
              value={password}
              placeholder="Password"
            />
          </View>

          <View style={styles.rowContainer}>
            <Button title="Login"  onPress={handleLogin} />
            <Button title="Create" onPress={handleCreateAccount} />
            <Button title="Logout" onPress={handleLogout} />
            <Button title="Delete" onPress={handleDeleteAccount} />
          </View>

        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 40,
    marginBottom: 8,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 30,
  },
  colContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 30,
  },
  sUser: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 8,
    width: 150,
  },
  message: {
    color: '#333',
    fontStyle: 'italic',
  },
});