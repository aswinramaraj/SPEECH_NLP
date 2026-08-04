import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, TextInput, Platform, Animated } from 'react-native';
import { Audio } from 'expo-av';

const PRACTICE_WORDS = ['Apple', 'Rabbit', 'Banana', 'Tiger', 'Elephant', 'Monkey', 'Zebra'];
const PRACTICE_SENTENCES = [
  'I am so happy today',
  'The quick brown fox',
  'We love speech therapy'
];

const PHONETICS: Record<string, string> = {
  'Apple': '/ˈæp.əl/',
  'Rabbit': '/ˈræb.ɪt/',
  'Banana': '/bəˈnæn.ə/',
  'Tiger': '/ˈtaɪ.ɡər/',
  'Elephant': '/ˈel.ɪ.fənt/',
  'Monkey': '/ˈmʌŋ.ki/',
  'Zebra': '/ˈziː.brə/'
};

export default function PracticeScreen() {
  const [selectedWord, setSelectedWord] = useState(PRACTICE_WORDS[0]);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  // To deal with dynamic ngrok URLs
  const [apiUrl, setApiUrl] = useState('https://186f-34-148-186-143.ngrok-free.app');

  useEffect(() => {
    (async () => {
      await Audio.requestPermissionsAsync();
    })();
  }, []);

  const startRecording = async () => {
    try {
      setResult(null);
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    setLoading(true);
    setIsRecording(false);
    
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        await sendAudioToBackend(uri);
      }
    } catch (err) {
      console.error('Failed to stop recording', err);
      setLoading(false);
    }
  };

  const sendAudioToBackend = async (uri: string) => {
    try {
      const formData = new FormData();
      formData.append('target_word', selectedWord);
      
      const fileType = Platform.OS === 'ios' ? 'audio/m4a' : 'audio/webm';
      const fileName = `recording.${Platform.OS === 'ios' ? 'm4a' : 'weba'}`;

      formData.append('audio', {
        uri,
        name: fileName,
        type: fileType,
      } as any);

      const res = await fetch(`${apiUrl.trim().replace(/\/$/, '')}/analyse/audio`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error('Error uploading audio:', error);
      alert('Failed to connect to the backend. Please check your API URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.headerSpacer}>
            <Text style={styles.title}>Your Learning Path 🗺️</Text>
        </View>

        <View style={styles.pathContainer}>
          {PRACTICE_WORDS.map((word, index) => {
            const isLeft = index % 2 === 0;
            const isSelected = selectedWord === word;
            return (
              <WordNode 
                key={word} 
                word={word} 
                index={index} 
                isLeft={isLeft} 
                isSelected={isSelected} 
                onPress={() => {
                  setSelectedWord(word);
                  setResult(null);
                }} 
              />
            );
          })}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sentences</Text>
          </View>

          {PRACTICE_SENTENCES.map((sentence, index) => {
            const pathIndex = index + PRACTICE_WORDS.length;
            const isLeft = pathIndex % 2 === 0;
            const isSelected = selectedWord === sentence;
            return (
              <WordNode 
                key={sentence} 
                word={sentence} 
                index={pathIndex} 
                isLeft={isLeft} 
                isSelected={isSelected} 
                onPress={() => {
                  setSelectedWord(sentence);
                  setResult(null);
                }} 
              />
            );
          })}

          {/* Coming Soon Node */}
          <View style={[styles.wordNodeContainer, { alignItems: 'center', marginTop: 20 }]}>
            <View style={styles.comingSoon3D}>
              <View style={styles.comingSoonInner}>
                <Text style={styles.comingSoonText}>🔒 Complete set coming soon!</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={{height: 150}} />
      </ScrollView>

      {/* Floating Bottom Sheet for Recording */}
      <View style={styles.bottomSheet}>
        <View style={styles.targetWordHeader}>
          <Text style={styles.targetWordLabel}>Target Word: <Text style={styles.targetWordHighlight}>{selectedWord}</Text></Text>
          {PHONETICS[selectedWord] ? (
            <Text style={styles.phoneticText}>{PHONETICS[selectedWord]}</Text>
          ) : null}
        </View>
        
        {result ? (
           <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultTitle}>Score: <Text style={{color: result.score >= 85 ? '#58CC02' : '#FF9600'}}>{result.score}%</Text></Text>
                <Text style={[styles.resultGrade, { color: result.score >= 85 ? '#58CC02' : '#FF9600' }]}>
                    {result.grade.toUpperCase()}
                </Text>
              </View>
              <View style={styles.hintBox}>
                <Text style={styles.hintText}>💡 {result.hint}</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={() => setResult(null)}
              >
                 <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
           </View>
        ) : loading ? (
           <View style={styles.loaderContainer}>
             <ActivityIndicator size="large" color="#1CB0F6" />
             <Text style={styles.loadingText}>Analyzing...</Text>
           </View>
        ) : (
           <View style={styles.recordActionArea}>
              <TouchableOpacity 
                style={[
                    styles.recordButton3D, 
                    isRecording && { marginTop: 8, paddingBottom: 0, borderBottomWidth: 0 }
                ]}
                onPressIn={startRecording}
                onPressOut={stopRecording}
                activeOpacity={1}
              >
                <View style={[styles.recordButtonInner, isRecording && styles.recordingActiveInner]}>
                    <Text style={styles.recordButtonText}>
                        {isRecording ? '🎙️ Listening...' : 'Hold to Speak'}
                    </Text>
                </View>
              </TouchableOpacity>
           </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Clean white background
  },
  scrollContainer: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#FFFFFF', 
  },
  headerSpacer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#3C3C3C',
    letterSpacing: 1,
  },
  pathContainer: {
    alignItems: 'center',
    width: '100%',
  },
  sectionHeader: {
    marginVertical: 30,
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  wordNodeContainer: {
    width: '100%',
    marginBottom: 20,
  },
  alignLeft: {
    alignItems: 'flex-start',
    paddingLeft: '10%',
  },
  alignRight: {
    alignItems: 'flex-end',
    paddingRight: '10%',
  },
  // 3D Button wrapper
  wordButton3D: {
    backgroundColor: '#E5E5E5', // shadow color
    borderRadius: 35,
    paddingBottom: 6, // 3D depth
  },
  wordButtonSelected3D: {
    backgroundColor: '#1899D6', // active shadow color (blue)
  },
  // Inner button face
  wordButtonInner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 35,
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  wordButtonInnerSelected: {
    backgroundColor: '#1CB0F6', // active face color
    borderColor: '#1899D6',
  },
  wordText: {
    fontSize: 20,
    color: '#AFB0B5',
    fontWeight: '800',
    letterSpacing: 1,
  },
  wordTextSelected: {
    color: '#FFFFFF',
  },
  // Bottom Sheet
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 2,
    borderTopColor: '#E5E5E5',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  targetWordHeader: {
    alignItems: 'center',
    marginBottom: 15,
  },
  targetWordLabel: {
    fontSize: 18,
    color: '#AFB0B5',
    fontWeight: '700',
  },
  targetWordHighlight: {
    color: '#3C3C3C',
    fontSize: 22,
  },
  phoneticText: {
    fontSize: 18,
    color: '#1CB0F6', // Duolingo blue
    fontWeight: '600',
    marginTop: 5,
    fontStyle: 'italic',
  },
  recordActionArea: {
    alignItems: 'center',
  },
  // 3D Record Button
  recordButton3D: {
    backgroundColor: '#58A700', // green dark
    borderRadius: 25,
    paddingBottom: 8,
    width: '100%',
  },
  recordButtonInner: {
    backgroundColor: '#58CC02', // green light
    borderRadius: 25,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingActiveInner: {
    backgroundColor: '#FF4B4B', // red when recording
  },
  recordButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  loaderContainer: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  loadingText: {
    marginTop: 10,
    color: '#1CB0F6',
    fontWeight: '800',
    fontSize: 16,
  },
  // Results
  resultCard: {
    backgroundColor: '#FFFFFF',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#3C3C3C',
  },
  resultGrade: {
    fontSize: 22,
    fontWeight: '900',
  },
  hintBox: {
    backgroundColor: '#F7F7F7',
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#E5E5E5',
  },
  hintText: {
    fontSize: 16,
    color: '#4B4B4B',
    fontWeight: '700',
  },
  retryButton: {
    padding: 15,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#1CB0F6',
    fontWeight: '900',
    fontSize: 18,
    textTransform: 'uppercase',
  },
  // Coming Soon Styles
  comingSoon3D: {
    backgroundColor: '#D1D5DB', // gray shadow
    borderRadius: 35,
    paddingBottom: 6, // 3D depth
    opacity: 0.8,
  },
  comingSoonInner: {
    backgroundColor: '#F3F4F6', // gray inner
    borderRadius: 35,
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  comingSoonText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '800',
    letterSpacing: 0.5,
  }
});

// Extracted WordNode for Animation and Colors
const WordNode = ({ word, index, isLeft, isSelected, onPress }: any) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.9, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
    onPress();
  };

  const PAIRS = [
    { face: '#58CC02', shadow: '#58A700' }, // Green
    { face: '#CE82FF', shadow: '#A559CE' }, // Purple
    { face: '#FF4B4B', shadow: '#EA1515' }, // Red
    { face: '#FFC800', shadow: '#D9A100' }, // Gold
    { face: '#1CB0F6', shadow: '#1899D6' }, // Blue
  ];
  const color = PAIRS[index % PAIRS.length];

  return (
    <View style={[styles.wordNodeContainer, isLeft ? styles.alignLeft : styles.alignRight]}>
      <Animated.View style={{ 
          transform: [{ scale }],
          shadowColor: color.face,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: isSelected ? 0.9 : 0.5,
          shadowRadius: isSelected ? 20 : 10,
          elevation: isSelected ? 15 : 8,
      }}>
        <TouchableOpacity 
          activeOpacity={1}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.wordButton3D,
            { backgroundColor: color.shadow },
            isSelected && { marginTop: 6, paddingBottom: 0 }
          ]}
        >
          <View style={[
            styles.wordButtonInner,
            { backgroundColor: color.face, borderColor: color.shadow },
            isSelected && { borderColor: '#FFFFFF', borderWidth: 4 }
          ]}>
            <Text style={[styles.wordText, { color: '#FFFFFF' }]}>
              {word}
            </Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};
