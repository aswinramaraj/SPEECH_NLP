import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons'; // Requires @expo/vector-icons which is included in Expo

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    
    setIsLoading(true);
    setErrorMsg('');
    try {
      await login(email, password);
    } catch (e: any) {
       setErrorMsg(e.message || 'Failed to sign in. Check your credentials.');
    } finally {
       setIsLoading(false);
    }
  };

  return (
    <LinearGradient 
        colors={['#fdfbfb', '#ebedee', '#d4ece3']} // Beautiful soft green-grey gradient
        style={styles.container}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Hello Again!</Text>
          <Text style={styles.subtitle}>Welcome back, You've{'\n'}been missed!</Text>
        </View>

        {errorMsg !== '' && <Text style={styles.errorText}>{errorMsg}</Text>}

        <View style={styles.formContainer}>
          <View style={styles.inputWrapper}>
             <TextInput
               style={styles.input}
               placeholder="Enter Email"
               placeholderTextColor="#A0A0A0"
               value={email}
               onChangeText={setEmail}
               autoCapitalize="none"
               keyboardType="email-address"
             />
          </View>

          <View style={styles.inputWrapper}>
             <TextInput
               style={styles.input}
               placeholder="Password"
               placeholderTextColor="#A0A0A0"
               value={password}
               onChangeText={setPassword}
               secureTextEntry={!showPassword}
             />
             <TouchableOpacity 
                style={styles.eyeIcon} 
                onPress={() => setShowPassword(!showPassword)}
             >
                <FontAwesome5 name={showPassword ? "eye" : "eye-slash"} size={18} color="#A0A0A0" />
             </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotBtn}>
             <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
             style={styles.signInButton} 
             onPress={handleLogin}
             disabled={isLoading}
          >
             {isLoading ? (
               <ActivityIndicator color="#fff" />
             ) : (
               <Text style={styles.signInText}>Sign In</Text>
             )}
          </TouchableOpacity>
        </View>

        <View style={styles.socialSection}>
          <Text style={styles.orText}>or continue with</Text>
          <View style={styles.socialRow}>
             <TouchableOpacity style={styles.socialBtn}>
                <FontAwesome name="google" size={24} color="#EA4335" />
             </TouchableOpacity>
             <TouchableOpacity style={styles.socialBtn}>
                <FontAwesome name="apple" size={26} color="#000000" />
             </TouchableOpacity>
             <TouchableOpacity style={styles.socialBtn}>
                <FontAwesome name="facebook" size={24} color="#1877F2" />
             </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
           <Text style={styles.footerText}>Don't have an account? </Text>
           <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.registerText}>Register Now</Text>
           </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    padding: 30,
    justifyContent: 'space-evenly',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 20,
    color: '#666',
    textAlign: 'center',
    lineHeight: 28,
  },
  errorText: {
    color: '#E53935',
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: -10,
  },
  formContainer: {
    width: '100%',
  },
  inputWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3, // For android minimal shadow
  },
  input: {
    flex: 1,
    padding: 20,
    fontSize: 16,
    color: '#333',
  },
  eyeIcon: {
    padding: 20,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotText: {
    color: '#555',
    fontWeight: 'bold',
  },
  signInButton: {
    backgroundColor: '#0FA968', // Deep green like the image
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#0FA968',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  signInText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  socialSection: {
    alignItems: 'center',
  },
  orText: {
    color: '#666',
    marginBottom: 20,
    fontWeight: '600',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
  },
  socialBtn: {
    backgroundColor: 'transparent',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
  },
  registerText: {
    color: '#3F88E5',
    fontWeight: 'bold',
    fontSize: 14,
  }
});
