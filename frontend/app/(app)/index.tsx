import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';

const FUN_FACTS = [
  "Did you know? A giraffe's tongue is so long they can clean their own ears!",
  "A group of flamingos is called a 'flamboyance'.",
  "Octopuses have three hearts and blue blood!",
  "Butterflies taste with their feet.",
  "Sloths can hold their breath longer than dolphins!"
];

const MOTIVATIONS = [
  "You're doing amazing! Keep shining! ⭐",
  "Every word you practice makes you stronger! 💪",
  "Mistakes mean you're learning. Don't give up! 🚀",
  "You are capable of doing hard things! ✨",
  "Believe in yourself! You are a superstar! 🌟"
];

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  
  const [funFact, setFunFact] = useState('');
  const [motivation, setMotivation] = useState('');

  useEffect(() => {
    setFunFact(FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)]);
    setMotivation(MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)]);
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi, {typeof user === 'string' ? user : (user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Friend')}! 👋</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Ready to practice?</Text>
        <Text style={styles.subtitle}>Let's improve your pronunciation today!</Text>
        
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={() => router.push('/practice')}
        >
          <Text style={styles.actionButtonText}>Start Practice 🎤</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Your Progress 🌟</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Words</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Perfect</Text>
          </View>
        </View>
      </View>

      <View style={styles.funCard}>
        <Text style={styles.motivationText}>{motivation}</Text>
        <View style={styles.divider} />
        <Text style={styles.funFactTitle}>🧠 Fun Fact!</Text>
        <Text style={styles.funFactText}>{funFact}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3FEE3', // Very light green
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  logoutButton: {
    backgroundColor: '#FF8A65',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 15,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#8BC34A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  actionButton: {
    backgroundColor: '#FF6F00', // Amber dark
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 25,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#FF6F00',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statsCard: {
    backgroundColor: '#E1F5FE', // Light blue
    borderRadius: 25,
    padding: 25,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0288D1',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0277BD',
  },
  statLabel: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  funCard: {
    backgroundColor: '#FFF9C4', // Yellowish playful card
    borderRadius: 25,
    padding: 25,
    marginTop: 30,
    borderWidth: 2,
    borderColor: '#FFD54F',
    alignItems: 'center',
    shadowColor: '#FFD54F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  motivationText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6F00',
    textAlign: 'center',
    marginBottom: 15,
  },
  divider: {
    width: '80%',
    height: 2,
    backgroundColor: '#FFE082',
    marginVertical: 10,
  },
  funFactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3F51B5',
    marginBottom: 5,
    marginTop: 10,
  },
  funFactText: {
    fontSize: 16,
    color: '#3949AB',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
